import json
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


def gh_set_commit_status_tool(
    owner: str,
    repo: str,
    sha: str,
    state: str,
    context: str,
    description: str = "",
    target_url: str = "",
    token_env: str = "GITHUB_TOKEN",
) -> Dict[str, Any]:
    """Set GitHub commit status (success|failure|pending|error)."""
    token = _env(token_env)
    url = f"https://api.github.com/repos/{owner}/{repo}/statuses/{sha}"
    payload: Dict[str, Any] = {"state": state, "context": context, "description": description}
    if target_url:
        payload["target_url"] = target_url
    r = requests.post(
        url,
        headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"},
        json=payload,
    )
    return _resp(r)

