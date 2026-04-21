import json
from typing import Any, Dict


def extract_json_tool(text: str) -> Dict[str, Any]:
    """
    Extract a JSON object from arbitrary text.
    Returns: {"ok": bool, "data": dict | None}
    """
    if not text:
        return {"ok": False, "data": None}
    try:
        return {"ok": True, "data": json.loads(text)}
    except Exception:
        start = text.find("{")
        end = text.rfind("}")
        if start >= 0 and end > start:
            try:
                return {"ok": True, "data": json.loads(text[start : end + 1])}
            except Exception:
                return {"ok": False, "data": None}
        return {"ok": False, "data": None}

