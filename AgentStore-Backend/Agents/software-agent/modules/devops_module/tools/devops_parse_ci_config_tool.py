import json
from typing import Any, Dict, List

try:
    import yaml
except ImportError:  # optional
    yaml = None


def _extract_yaml_or_json(text: str) -> Dict[str, Any]:
    if yaml is not None:
        try:
            data = yaml.safe_load(text)
            if isinstance(data, dict):
                return data
        except Exception:
            pass
    try:
        data = json.loads(text)
        if isinstance(data, dict):
            return data
    except Exception:
        pass
    return {}


def devops_parse_ci_config_tool(yaml_or_json_text: str) -> Dict[str, Any]:
    """
    Extract jobs/steps from a CI config (CircleCI/GitHub Actions-like).
    Returns: {"jobs":[{"name":..., "steps":[...]}]}
    """
    data = _extract_yaml_or_json(yaml_or_json_text) or {}
    jobs: List[Dict[str, Any]] = []
    for name, job in (data.get("jobs") or {}).items():
        steps: List[str] = []
        for st in job.get("steps", []):
            if isinstance(st, dict) and st:
                k = list(st.keys())[0]
                steps.append(k)
            else:
                steps.append(str(st))
        jobs.append({"name": name, "steps": steps})
    return {"jobs": jobs}

