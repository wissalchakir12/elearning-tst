import json
import os
from typing import Any, Dict, Optional, Tuple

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


def jira_create_issue_tool(
    base_url: str,
    project_key: str,
    summary: str,
    description: str,
    issue_type: str = "Task",
    email_env: str = "JIRA_EMAIL",
    api_token_env: str = "JIRA_API_TOKEN",
) -> Dict[str, Any]:
    """Create a Jira Cloud issue."""
    email = _env(email_env)
    api_token = _env(api_token_env)
    url = f"{base_url.rstrip('/')}/rest/api/3/issue"
    auth: Tuple[str, str] = (email, api_token)
    payload = {
        "fields": {
            "project": {"key": project_key},
            "summary": summary,
            "description": description,
            "issuetype": {"name": issue_type},
        }
    }
    r = requests.post(
        url,
        auth=auth,
        headers={"Accept": "application/json", "Content-Type": "application/json"},
        data=json.dumps(payload),
    )
    return _resp(r)

