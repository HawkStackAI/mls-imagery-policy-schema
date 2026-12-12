import json
import unittest
from pathlib import Path
from relto_rules import parse_lookup, lookup


class ClientTests(unittest.TestCase):
    def test_records(self):
        for directory in ["samples", "fixtures"]:
            for file in Path(directory).glob("*.json"):
                with self.subTest(file=file):
                    record = json.loads(file.read_text())
                    text = "Policy answer (JSON):" + json.dumps({"record": record})
                    result = parse_lookup({"result": {"content": [{"text": text}]}})
                    self.assertEqual(result["record"], record)
                    self.assertEqual(result["review"], directory == "fixtures")

    def test_malformed(self):
        with self.assertRaises(ValueError):
            parse_lookup({"result": {"isError": True}})
        with self.assertRaises(ValueError):
            lookup("")
