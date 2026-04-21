from typing import Any, Dict, List, Optional


def quality_score_tool(coverage_line_pct: float = 0.0, violations: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
    """
    Compute a 0–100 quality score from coverage percentage and violation severities.
    Returns: {"score": int}
    """
    score = int(max(0.0, min(100.0, float(coverage_line_pct or 0.0))))
    for v in (violations or []):
        sev = (v.get("severity") or "LOW").upper()
        score -= 5 if sev == "HIGH" else 2 if sev == "MEDIUM" else 1
    return {"score": max(0, min(score, 100))}

