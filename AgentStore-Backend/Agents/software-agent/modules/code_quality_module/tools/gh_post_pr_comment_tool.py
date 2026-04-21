import json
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


def gh_post_pr_comment_tool(
    owner: str,
    repo: str,
    pr_number: int,
    body: str,
    token_env: str = "GITHUB_TOKEN",
) -> Dict[str, Any]:
    """Post a comment on a GitHub pull request."""
    token = _env(token_env)
    url = f"https://api.github.com/repos/{owner}/{repo}/issues/{pr_number}/comments"
    r = requests.post(
        url,
        headers={"Authorization": f"Bearer {token}", "Accept": "application/vnd.github+json"},
        json={"body": body},
    )
    return _resp(r)

