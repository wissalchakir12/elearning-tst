from typing import Any, Dict

from ._utils import _count_by, _extract_json


def sec_comprehensive_scan_tool(scan_data: str) -> Dict[str, Any]:
    """
    Comprehensive security scan analysis tool that can handle multiple scan formats.
    Returns: {"findings":[{"type","severity","file","line","desc","tool"}], "by_severity":{...}}
    """
    try:
        data = _extract_json(scan_data) or {}
        findings = []

        if "vulnerabilities" in data:
            for v in data.get("vulnerabilities", []):
                findings.append({
                    "type": v.get("type", "vulnerability"),
                    "severity": (v.get("severity") or "LOW").upper(),
                    "file": v.get("file") or v.get("path") or "",
                    "line": v.get("line") or v.get("lineNumber"),
                    "desc": v.get("description") or v.get("title") or "",
                    "tool": v.get("tool") or "unknown",
                })
        elif "results" in data:
            for r in data.get("results", []):
                findings.append({
                    "type": "security_issue",
                    "severity": (r.get("severity") or "LOW").upper(),
                    "file": r.get("fileName") or r.get("path") or "",
                    "line": r.get("line") or r.get("lineNumber"),
                    "desc": r.get("description") or r.get("resultDescription") or "",
                    "tool": "security_scanner",
                })

        return {"findings": findings, "by_severity": _count_by(findings, "severity")}
    except Exception as e:
        return {"findings": [], "by_severity": {}, "error": str(e)}
