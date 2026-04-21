import json
from typing import Optional


def _extract_json(text: str) -> Optional[dict]:
    if not text:
        return None
    try:
        return json.loads(text)
    except Exception:
        s, e = text.find("{"), text.rfind("}")
        if s >= 0 and e > s:
            try:
                return json.loads(text[s : e + 1])
            except Exception:
                return None
    return None


def _to_number(val: object, default: float = 0.0) -> float:
    try:
        return float(val)
    except Exception:
        return float(default)
