import os
from typing import Any, Dict, Optional

import requests


def _env(name: str, required: bool = True) -> Optional[str]:
    val = os.getenv(name)
    if required and not val:
        raise RuntimeError(f"Missing env var: {name}")
    return val


def _resp(r: requests.Response) -> Dict[str, Any]:
    try:
        data = r.json()
    except Exception:
        data = {"text": r.text}
    ok = 200 <= r.status_code < 300
    return {"ok": ok, "status": r.status_code, "data": data, "error": None if ok else data}


def gl_trigger_pipeline_tool(
    project_id: str,
    ref: str,
    trigger_token_env: str = "GITLAB_TRIGGER_TOKEN",
    variables: Optional[Dict[str, Any]] = None,
    base_url: str = "https://gitlab.com",
) -> Dict[str, Any]:
    """Trigger a GitLab CI/CD pipeline via trigger token."""
    trig = _env(trigger_token_env)
    url = f"{base_url}/api/v4/projects/{project_id}/trigger/pipeline"
    data: Dict[str, Any] = {"token": trig, "ref": ref}
    if variables:
        for k, v in variables.items():
            data[f"variables[{k}]"] = str(v)
    r = requests.post(url, data=data)
    return _resp(r)

