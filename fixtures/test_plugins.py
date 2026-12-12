import base64
import json
import re
import unittest
from pathlib import Path
from urllib.parse import urlparse, parse_qs


class PluginTests(unittest.TestCase):
    def test_distribution(self):
        root = Path(__file__).resolve().parent.parent
        def read(name):
            return json.loads((root / name).read_text())
        claude = read('.claude-plugin/marketplace.json')
        codex = read('.agents/plugins/marketplace.json')
        self.assertEqual(claude['name'], codex['name'])
        path = claude['plugins'][0]['source']
        self.assertEqual(path, codex['plugins'][0]['source']['path'])
        for provider in ('claude', 'codex'):
            manifest = read(path + '/.' + provider + '-plugin/plugin.json')
            self.assertEqual(manifest['name'], 'relto')
        endpoint = 'https://relto.app/api/mcp'
        self.assertEqual(read(path + '/.mcp.json')['mcpServers']['relto']['url'], endpoint)
        self.assertEqual(read('examples/mcp.json')['servers']['relto']['url'], endpoint)
        skill = 'skills/relto-mls-rules/SKILL.md'
        self.assertEqual((root / path / skill).read_bytes(), (root / skill).read_bytes())
        url = re.search(r'\[Install in Cursor\]\(([^)]+)\)', (root / 'README.md').read_text())[1]
        config = parse_qs(urlparse(url).query)['config'][0]
        self.assertEqual(json.loads(base64.b64decode(config)), {'url': endpoint})
        self.assertEqual(read('examples/cursor-mcp.json')['mcpServers']['relto'], {'url': endpoint})
