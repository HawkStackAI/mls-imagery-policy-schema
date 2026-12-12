=== RELTO MLS Photo Rules ===
Stable tag: 0.1.0
Requires PHP: 7.4
License: GPLv2 or later

Display a board-specific photo disclosure checklist on your website.

== Installation ==
Activate the plugin and insert [relto_rules board="bright-mls"] in a shortcode block. Supported IDs are bright-mls, crmls, canopy-mls, beachesmls and har. The shortcode does not inspect images or approve listings.

== External service ==
Using this shortcode opts the site into calls to https://relto.app/api/mcp for public rules. Your server sends the selected MLS name and standard WordPress HTTP metadata, which may include your site URL. No visitor details or photos are requested. Results cache for 15 minutes and lookup failures for one minute. Account for any additional site cache. Verify sources before publishing.
Privacy: https://relto.app/privacy
Terms: https://relto.app/terms
