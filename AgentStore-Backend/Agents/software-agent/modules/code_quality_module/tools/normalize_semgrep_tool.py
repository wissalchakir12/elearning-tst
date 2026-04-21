from typing import Any, Dict, List

from .extract_json_tool import extract_json_tool
from .extract_yaml_tool import extract_yaml_tool


def normalize_semgrep_tool(doc_text: str) -> Dict[str, Any]:
    """
    Normalize a Semgrep JSON/YAML report into generic findings.
    Returns: {"findings":[{"rule_id","title","severity","file","line","message"}]}
    """
    data = extract_json_tool(doc_text)["data"] or extract_yaml_tool(doc_text)["data"] or {}
    findings: List[Dict[str, Any]] = []
    for r in (data or {}).get("results", []):
        loc = r.get("path") or (r.get("extra", {}).get("metavars", {}).get("path", {}).get("abstract_content"))
        sev = (r.get("extra", {}).get("severity") or "LOW").upper()
        findings.append(
            {
                "rule_id": r.get("check_id") or r.get("rule_id"),
                "title": r.get("extra", {}).get("message") or "Semgrep finding",
                "severity": sev,
                "file": loc or r.get("path"),
                "line": (r.get("start") or {}).get("line"),
                "message": (r.get("extra", {}).get("metadata") or {}).get("shortlink", ""),
            }
        )
    return {"findings": findings}

