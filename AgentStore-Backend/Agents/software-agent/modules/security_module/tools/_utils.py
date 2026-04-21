import json
from typing import Any, Dict, List, Optional

try:
    import yaml
except ImportError:
    yaml = None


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


def _extract_yaml(text: str) -> Optional[dict]:
    if not text or yaml is None:
        return None
    try:
        return yaml.safe_load(text)
    except Exception:
        return None


def _count_by(items: List[Dict[str, Any]], key: str) -> Dict[str, int]:
    out: Dict[str, int] = {}
    for it in items or []:
        k = str(it.get(key, "") or "").upper()
        out[k] = out.get(k, 0) + 1
    return out
