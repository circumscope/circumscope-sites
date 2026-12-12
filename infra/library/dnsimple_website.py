#!/usr/bin/python
"""Additive reconciliation for the four explicitly approved website zones."""
import json
import urllib.error
import urllib.request

from ansible.module_utils.basic import AnsibleModule

DOMAINS = {"circumscope.com", "circumscope.app", "circumscope.org", "circumscope.dev"}


def desired_records(challenge, web_enabled, ipv4, ipv6):
    records = [{"name": "_github-pages-challenge-circumscope", "type": "TXT", "content": challenge, "ttl": 300}]
    if web_enabled:
        records += [{"name": "", "type": kind, "content": address, "ttl": 300}
                    for kind, addresses in [("A", ipv4), ("AAAA", ipv6)] for address in addresses]
        records.append({"name": "www", "type": "CNAME", "content": "circumscope.github.io", "ttl": 300})
    return records


def canonical(record):
    content = record["content"].strip()
    if record["type"] == "CNAME":
        content = content.rstrip(".").lower()
    if record["type"] == "TXT":
        content = content.strip('"')
    return record["name"], record["type"], content


def plan_records(existing, desired):
    """Never replace, delete, or silently combine conflicting web destinations."""
    wanted = {canonical(record) for record in desired}
    web_enabled = any(record["type"] == "A" for record in desired)
    for record in existing:
        name, kind, _ = canonical(record)
        owned = name == "_github-pages-challenge-circumscope"
        owned |= web_enabled and name == "www"
        owned |= web_enabled and name == "" and kind in {"A", "AAAA", "ALIAS", "CNAME", "URL"}
        if owned and canonical(record) not in wanted:
            raise ValueError(f"Conflicting {kind} record at {name or '@'}; preserved without changes. Review the owning record before cutover.")
    present = {canonical(record) for record in existing}
    return [record for record in desired if canonical(record) not in present]


class Dnsimple:
    def __init__(self, token, account, domain):
        self.token = token
        self.base = f"https://api.dnsimple.com/v2/{account}/zones/{domain}"

    def request(self, method, suffix="", body=None):
        request = urllib.request.Request(
            self.base + suffix, method=method,
            data=json.dumps(body).encode() if body is not None else None,
            headers={"Authorization": f"Bearer {self.token}", "Accept": "application/json", "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.load(response)
        except urllib.error.HTTPError as error:
            # Response bodies and request headers may contain credentials or private records.
            raise RuntimeError(f"DNSimple {method} request failed with HTTP {error.code}; response omitted.") from None
        except (urllib.error.URLError, TimeoutError):
            raise RuntimeError("DNSimple connection failed; request details omitted.") from None

    def inventory(self):
        zone = self.request("GET")["data"]
        records, page = [], 1
        while True:
            response = self.request("GET", f"/records?per_page=100&page={page}")
            records.extend(response["data"])
            if page >= response["pagination"]["total_pages"]:
                break
            page += 1
        return zone, records


def main():
    module = AnsibleModule(argument_spec={
        "token": {"type": "str", "required": True, "no_log": True},
        "account": {"type": "int", "required": True},
        "domain": {"type": "str", "required": True, "choices": sorted(DOMAINS)},
        "active": {"type": "bool", "default": False},
        "challenge": {"type": "str", "required": True},
        "web_enabled": {"type": "bool", "default": False},
        "ipv4": {"type": "list", "elements": "str", "required": True},
        "ipv6": {"type": "list", "elements": "str", "required": True},
    }, supports_check_mode=True)
    p = module.params
    if p["account"] != 180391:
        module.fail_json(msg="Only the approved DNSimple account is supported.")
    api = Dnsimple(p["token"], p["account"], p["domain"])
    try:
        zone, existing = api.inventory()
        if zone.get("secondary"):
            raise ValueError("Secondary DNS zone detected; refusing to change it.")
        desired = desired_records(p["challenge"], p["web_enabled"], p["ipv4"], p["ipv6"])
        missing = plan_records(existing, desired)
        activate = p["active"] and not zone["active"]
        if not module.check_mode:
            for record in missing:
                api.request("POST", "/records", record)
            if activate:
                api.request("PUT", "/activation")
        module.exit_json(changed=bool(missing or activate), domain=p["domain"],
                         existing_record_count=len(existing), added_record_count=len(missing),
                         activation_required=activate, web_enabled=p["web_enabled"])
    except (RuntimeError, ValueError) as error:
        module.fail_json(msg=str(error))


if __name__ == "__main__":
    main()
