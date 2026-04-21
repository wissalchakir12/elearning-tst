from typing import Any, Dict

from ._utils import _count_by, _extract_json


def sec_normalize_checkmarx_tool(json_text: str) -> Dict[str, Any]:
    """
    Normalise un rapport Checkmarx JSON.
    Returns: {"findings":[{"query","severity","file","line","desc"}], "by_severity":{...}}
    """
    data = _extract_json(json_text) or {}
    findings = []
    for r in data.get("results", []):
        findings.append({
            "query": r.get("queryName") or r.get("queryID"),
            "severity": (r.get("severity") or "LOW").upper(),
            "file": r.get("fileName") or r.get("path"),
            "line": r.get("line"),
            "desc": r.get("description") or r.get("resultDescription") or "",
        })
    return {"findings": findings, "by_severity": _count_by(findings, "severity")}
