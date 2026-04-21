import json
from typing import Any, Dict, Optional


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


def pm_burndown_from_events_tool(text: str) -> Dict[str, Any]:
    """
    Compute a burndown (date -> remaining_points) from 'add/remove/close' events with 'points'.
    Input JSON: {"events":[{"date":"YYYY-MM-DD","op":"add|remove|close","points":N}...]}
    Returns: {"burndown": {"YYYY-MM-DD": remaining_points, ...}}
    """
    data = _extract_json(text) or {}
    series: Dict[str, float] = {}
    remaining = 0.0
    for ev in sorted(data.get("events", []), key=lambda x: x.get("date", "")):
        op = (ev.get("op") or "").lower()
        pts = _to_number(ev.get("points", 0))
        date = ev.get("date", "")
        if op in ("add", "open"):
            remaining += pts
        elif op in ("remove",):
            remaining -= pts
        elif op in ("close", "done"):
            remaining -= pts
        remaining = max(0.0, remaining)
        series[date] = round(remaining, 2)
    return {"burndown": series}

