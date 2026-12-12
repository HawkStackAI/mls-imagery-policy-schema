<?php
/**
 * Plugin Name: RELTO MLS Photo Rules
 * Description: Show an MLS photo disclosure checklist with [relto_rules board="bright-mls"].
 * Version: 0.1.0
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 * Author: RELTO
 */
defined('ABSPATH') || exit;

function relto_rules_parse($raw, $id) {
    $rpc = json_decode($raw, true);
    $text = $rpc['result']['content'][0]['text'] ?? null;
    if (!is_string($text) || !empty($rpc['error']) || !empty($rpc['result']['isError'])) return false;
    $parts = explode('Policy answer (JSON):', $text);
    if (count($parts) !== 2) return false;
    $a = json_decode($parts[1], true);
    $r = $a['record'] ?? [];
    if (($r['board']['id'] ?? '') !== $id || ($r['status'] ?? '') !== 'confirmed'
        || ($r['confirmation']['status'] ?? '') !== 'confirmed' || ($r['schemaVersion'] ?? '') !== '0.1.0'
        || !empty($a['candidates']) || !empty($r['conflicts']) || !empty($r['exceptions'])
        || !empty($r['supersededBy']) || empty($r['sources'][0]['citation'])
        || !is_string($a['policy_snapshot_id'] ?? null)) return false;
    $q = $r['requirements'] ?? [];
    $placements = $q['placement'] ?? null;
    if (!is_array($placements) || ($q['disclosureRequired'] ?? null) !== (count($placements) > 0)
        || !in_array($q['onImageText'] ?? null, ['unknown','permitted','prohibited'], true)
        || !in_array($q['originalImageRequired'] ?? null, [true,false,'unknown'], true)) return false;
    $names = ['public_remarks'=>'Public remarks','private_remarks'=>'Private remarks','photo_description'=>'Photo description',
        'on_image'=>'On the image','adjacent_to_image'=>'Adjacent to the image','link_url_or_qr_to_original'=>'Link or QR code to original'];
    $lines = [];
    foreach ($placements as $p) {
        if (!is_string($p) || !isset($names[$p]) || ($p === 'on_image' && $q['onImageText'] === 'prohibited')) return false;
        $lines[] = $names[$p];
    }
    if (!empty($q['placementDetail'])) $lines[] = $q['placementDetail'];
    if ($q['onImageText'] === 'prohibited') $lines[] = 'Keep disclosure text off the image.';
    if ($q['onImageText'] === 'unknown') $lines[] = 'Verify whether image text is allowed.';
    if ($q['originalImageRequired'] === true) $lines[] = 'Include the original photo.';
    if ($q['originalImageRequired'] === 'unknown') $lines[] = 'Verify the original-photo requirement.';
    foreach ($r['sources'] as $s) $lines[] = $s['citation'] ?? null;
    $lines[] = $a['policy_snapshot_id'];
    foreach ($lines as $line) if (!is_string($line) || trim($line)==='') return false;
    return $lines;
}

function relto_rules_shortcode($atts) {
    $boards = ['bright-mls'=>'Bright MLS','crmls'=>'CRMLS','canopy-mls'=>'Canopy MLS','beachesmls'=>'BeachesMLS','har'=>'HAR'];
    $id = $atts['board'] ?? '';
    $hold = '<p>MLS review required. Verify the destination and current disclosure policy.</p>';
    if (!is_string($id) || !isset($boards[$id])) return $hold;
    $key = 'relto_rules_v1_' . $id;
    $lines = get_transient($key);
    if ($lines === false) {
        $rpc = ['jsonrpc'=>'2.0','id'=>1,'method'=>'tools/call','params'=>['name'=>'check_board_rule','arguments'=>['board_name'=>$boards[$id]]]];
        $res = wp_safe_remote_post('https://relto.app/api/mcp', [
            'timeout'=>6,'redirection'=>0,'limit_response_size'=>131072,
            'headers'=>['Content-Type'=>'application/json','Accept'=>'application/json, text/event-stream'],
            'body'=>wp_json_encode($rpc)]);
        $lines = is_wp_error($res) || wp_remote_retrieve_response_code($res)!==200 ? false :
            relto_rules_parse(wp_remote_retrieve_body($res),$id);
        set_transient($key,$lines ?: [],$lines ? 900 : 60);
    }
    if (!$lines) return $hold;
    $html = '<aside><strong>'.esc_html($boards[$id]).' virtual staging checklist</strong><ul>';
    foreach ($lines as $line) $html .= '<li>'.esc_html($line).'</li>';
    return $html.'</ul><small>Check the current source and listing before publishing.</small></aside>';
}
add_shortcode('relto_rules','relto_rules_shortcode');
