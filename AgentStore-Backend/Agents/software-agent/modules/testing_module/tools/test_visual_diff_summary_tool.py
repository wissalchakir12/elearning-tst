from typing import Any, Dict

from ._utils import _extract_json, _to_number


def test_visual_diff_summary_tool(json_text: str) -> Dict[str, Any]:
    """
    Parse un résultat de visual testing type Applitools-like (JSON simplifié).
    Input: {"results":[{"name":"page X","diff_pct":1.2,"status":"passed|failed"}]}
    Returns: {"passed":N,"failed":N,"avg_diff_pct":X}
    """
    data = _extract_json(json_text) or {}
    results = data.get("results", []) or []
    passed = sum(1 for r in results if str(r.get("status", "")).lower() == "passed")
    failed = sum(1 for r in results if str(r.get("status", "")).lower() == "failed")
    diffs = [_to_number(r.get("diff_pct", 0)) for r in results]
    avg = round(sum(diffs) / len(diffs), 2) if diffs else 0.0
    return {"passed": passed, "failed": failed, "avg_diff_pct": avg}
