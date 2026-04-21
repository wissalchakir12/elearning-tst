from typing import Any, Dict

from ._utils import _count_by, _extract_json, _extract_yaml


def sec_policy_compliance_tool(policy_yaml_or_json_text: str, findings_text: str) -> Dict[str, Any]:
    """
    Évalue une policy (YAML/JSON) contre des findings normalisés (JSON).
    Returns: {"status":"PASS|FAIL", "violations":[...]}
    Policy ex.: {"min_coverage":80,"block_on":{"HIGH":1,"MEDIUM":5}}
    """
    policy = _extract_yaml(policy_yaml_or_json_text) or _extract_json(policy_yaml_or_json_text) or {}
    f = _extract_json(findings_text) or {}
    by_sev = f.get("by_severity") or _count_by(f.get("findings", []), "severity")
    violations = []
    block_on = policy.get("block_on", {})
    for sev, limit in (block_on or {}).items():
        n = int(by_sev.get(str(sev).upper(), 0))
        if n >= int(limit):
            violations.append({"severity": str(sev).upper(), "count": n, "limit": int(limit)})
    status = "FAIL" if violations else "PASS"
    return {"status": status, "violations": violations}
