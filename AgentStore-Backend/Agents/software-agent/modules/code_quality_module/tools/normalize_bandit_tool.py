from typing import Any, Dict, List

from .extract_json_tool import extract_json_tool
from .extract_yaml_tool import extract_yaml_tool


def normalize_bandit_tool(doc_text: str) -> Dict[str, Any]:
    """
    Normalize a Bandit JSON/YAML report into generic findings.
    Returns: {"findings":[{"rule_id","title","severity","file","line","message"}]}
    """
    data = extract_json_tool(doc_text)["data"] or extract_yaml_tool(doc_text)["data"] or {}
    findings: List[Dict[str, Any]] = []
    for r in (data or {}).get("results", []):
        findings.append(
            {
                "rule_id": r.get("test_id") or r.get("test_name"),
                "title": r.get("issue_text"),
                "severity": (r.get("issue_severity") or "LOW").upper(),
                "file": r.get("filename"),
                "line": r.get("line_number"),
                "message": r.get("more_info") or r.get("issue_confidence"),
            }
        )
    return {"findings": findings}

