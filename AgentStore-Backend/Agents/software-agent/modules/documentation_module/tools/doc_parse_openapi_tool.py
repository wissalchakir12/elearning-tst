import json
from typing import Any, Dict, List

try:
    import yaml
except ImportError:  # optional
    yaml = None


def _extract_openapi(text: str) -> Dict[str, Any]:
    if not text:
        return {}
    # Try JSON first
    try:
        data = json.loads(text)
        if isinstance(data, dict):
            return data
    except Exception:
        pass
    # Then YAML
    if yaml is not None:
        try:
            data = yaml.safe_load(text)
            if isinstance(data, dict):
                return data
        except Exception:
            pass
    return {}


def doc_parse_openapi_tool(text: str) -> Dict[str, Any]:
    """
    Extract endpoints from an OpenAPI (YAML/JSON): method, path, summary.
    Returns: {"endpoints":[{"method","path","summary"}]}
    """
    data = _extract_openapi(text) or {}
    endpoints: List[Dict[str, Any]] = []
    for path, methods in (data.get("paths") or {}).items():
        for method, spec in (methods or {}).items():
            if not isinstance(spec, dict):
                continue
            endpoints.append(
                {
                    "method": method.upper(),
                    "path": path,
                    "summary": spec.get("summary") or (spec.get("operationId") or ""),
                }
            )
    return {"endpoints": endpoints}

