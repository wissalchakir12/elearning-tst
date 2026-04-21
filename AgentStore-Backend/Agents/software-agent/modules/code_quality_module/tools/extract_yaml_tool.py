from typing import Any, Dict

try:
    import yaml
except ImportError:  # optional dependency
    yaml = None


def extract_yaml_tool(text: str) -> Dict[str, Any]:
    """
    Extract a YAML object from text if PyYAML is available.
    Returns: {"ok": bool, "data": dict | None}
    """
    if not text or yaml is None:
        return {"ok": False, "data": None}
    try:
        data = yaml.safe_load(text)
        return {"ok": True, "data": data}
    except Exception:
        return {"ok": False, "data": None}

