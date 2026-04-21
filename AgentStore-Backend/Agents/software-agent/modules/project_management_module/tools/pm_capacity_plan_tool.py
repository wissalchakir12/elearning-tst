import json
from typing import Any, Dict, Optional, List


def _extract_json(text: str) -> Optional[dict]:
    if not text:
        return None
    try:
        return json.loads(text)
    except Exception:
        return None


def _to_number(val: Any, default: float = 0.0) -> float:
    try:
        return float(val)
    except Exception:
        return float(default)


def pm_capacity_plan_tool(text: str) -> Dict[str, Any]:
    """
    Estimate sprint capacity: velocity, team availability, focus factor.
    Input JSON: {"velocity": N, "members":[{"name":"A","availability":1.0}, ...], "focus_factor": 0.7}
    Returns: {"capacity_points": X}
    """
    data = _extract_json(text) or {}
    velocity = _to_number(data.get("velocity", 0))
    focus = _to_number(data.get("focus_factor", 0.7))
    members: List[Dict[str, Any]] = data.get("members", [])
    availability = sum(_to_number(m.get("availability", 1.0)) for m in members) or 1.0
    capacity = velocity * focus * availability
    return {"capacity_points": round(capacity, 2)}

