import importlib.util
import pathlib
import unittest

spec = importlib.util.spec_from_file_location("dns", pathlib.Path(__file__).parents[1] / "infra/library/dnsimple_website.py")
dns = importlib.util.module_from_spec(spec)
spec.loader.exec_module(dns)


class DnsSafetyTests(unittest.TestCase):
    def setUp(self):
        self.desired = dns.desired_records("public-challenge", True, ["185.199.108.153"], ["2606:50c0:8000::153"])

    def test_unrelated_records_are_preserved_and_second_apply_is_empty(self):
        unrelated = [{"name": "", "type": "MX", "content": "mail.example.test"},
                     {"name": "", "type": "TXT", "content": "unrelated verification"},
                     {"name": "api", "type": "A", "content": "192.0.2.1"}]
        self.assertEqual(dns.plan_records(unrelated, self.desired), self.desired)
        self.assertEqual(dns.plan_records(unrelated + self.desired, self.desired), [])

    def test_conflicting_apex_www_and_ownership_records_stop(self):
        for record in [{"name": "", "type": "A", "content": "192.0.2.1"},
                       {"name": "", "type": "ALIAS", "content": "example.test"},
                       {"name": "www", "type": "TXT", "content": "preserve"},
                       {"name": "_github-pages-challenge-circumscope", "type": "TXT", "content": "other"}]:
            with self.subTest(record=record), self.assertRaises(ValueError):
                dns.plan_records([record], self.desired)

    def test_verification_phase_does_not_adopt_web_records(self):
        desired = dns.desired_records("public-challenge", False, [], [])
        existing = [{"name": "", "type": "A", "content": "192.0.2.1"}]
        self.assertEqual(dns.plan_records(existing, desired), desired)

    def test_equivalent_txt_quotes_and_cname_dot_are_idempotent(self):
        existing = [dict(r) for r in self.desired]
        existing[0]["content"] = '"public-challenge"'
        existing[-1]["content"] = "circumscope.github.io."
        self.assertEqual(dns.plan_records(existing, self.desired), [])
