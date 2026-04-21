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


def slack_webhook_post_tool(text: str, webhook_env: str = "SLACK_WEBHOOK_URL") -> Dict[str, Any]:
    """Post a simple message via Slack Incoming Webhook."""
    url = _env(webhook_env)
    r = requests.post(
        url,
        headers={"Content-Type": "application/json"},
        data=json.dumps({"text": text}),
    )
    return _resp(r)

