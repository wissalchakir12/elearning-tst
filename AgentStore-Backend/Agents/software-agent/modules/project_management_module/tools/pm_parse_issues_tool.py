import json
from typing import Any, Dict, List, Optional

try:
    import yaml
except ImportError:  # optional
    yaml = None


def _extract_json(text: str) -> Optional[dict]:
    if not text:
        return None
    try:
        return json.loads(text)
    except Exception:
        # Try to locate a JSON object within text
        s, e = text.find("{"), text.rfind("}")
        if s >= 0 and e > s:
            try:
                return json.loads(text[s : e + 1])
            except Exception:
                return None
    return None


def _extract_yaml(text: str) -> Optional[dict]:
    if not text or yaml is None:
        return None
    try:
        return yaml.safe_load(text)
    except Exception:
        return None


def _to_number(val: Any, default: float = 0.0) -> float:
    try:
        return float(val)
    except Exception:
        return float(default)


def pm_parse_issues_tool(json_or_yaml_text: str) -> Dict[str, Any]:
    """
    Parse a backlog (Linear/Jira-like) to extract: id, title, status, points, assignee.
    Returns: {"items":[{id,title,status,points,assignee,labels}], "totals":{"points":X}}
    """
    data = _extract_json(json_or_yaml_text) or _extract_yaml(json_or_yaml_text) or {}
    items: List[Dict[str, Any]] = []
    total_points = 0.0
    for it in data.get("issues", data.get("items", [])) or []:
        pts = _to_number(it.get("points") or it.get("story_points") or 0)
        total_points += pts
        assignee = it.get("assignee")
        if isinstance(assignee, dict):
            assignee_val = assignee.get("name")
        else:
            assignee_val = assignee
        items.append(
            {
                "id": it.get("id") or it.get("key"),
                "title": it.get("title") or it.get("summary"),
                "status": it.get("status") or it.get("state"),
                "points": pts,
                "assignee": assignee_val,
                "labels": it.get("labels") or [],
            }
        )
    return {"items": items, "totals": {"points": total_points}}

