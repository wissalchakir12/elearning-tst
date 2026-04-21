import os
from typing import Any, Dict, Optional

import requests


def _resp(r: requests.Response) -> Dict[str, Any]:
    try:
        data = r.json()
    except Exception:
        data = {"text": r.text}
    ok = 200 <= r.status_code < 300
    return {"ok": ok, "status": r.status_code, "data": data, "error": None if ok else data}


def _env(name: str, required: bool = True) -> Optional[str]:
    val = os.getenv(name)
    if required and not val:
        raise RuntimeError(f"Missing env var: {name}")
    return val


def sonarqube_project_status_tool(base_url: str, project_key: str, token_env: str = "SONARQUBE_TOKEN") -> Dict[str, Any]:
    """Fetch SonarQube quality gate status for a project."""
    token = _env(token_env)
    url = f"{base_url.rstrip('/')}/api/qualitygates/project_status?projectKey={project_key}"
    r = requests.get(url, auth=(token, ""))
    return _resp(r)

