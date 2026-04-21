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


def confluence_create_page_tool(
    base_url: str,
    space_key: str,
    title: str,
    html_body: str,
    user_env: str = "CONFLUENCE_USER",
    token_env: str = "CONFLUENCE_TOKEN",
) -> Dict[str, Any]:
    """Create a Confluence Cloud page with simple HTML body."""
    user = _env(user_env)
    token = _env(token_env)
    url = f"{base_url.rstrip('/')}/wiki/rest/api/content"
    payload = {
        "type": "page",
        "title": title,
        "space": {"key": space_key},
        "body": {"storage": {"value": html_body, "representation": "storage"}},
    }
    r = requests.post(
        url,
        auth=(user, token),
        headers={"Content-Type": "application/json"},
        data=json.dumps(payload),
    )
    return _resp(r)

