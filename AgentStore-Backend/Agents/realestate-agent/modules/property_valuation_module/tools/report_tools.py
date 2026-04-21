"""
Report tools: read/write last data JSON files in module Documents/ folder
"""

import json
import re
from pathlib import Path

MODULE_ROOT = Path(__file__).resolve().parent.parent
DOCUMENTS_DIR = MODULE_ROOT / "Documents"

DOCUMENTS_DIR.mkdir(exist_ok=True)


def _parse_json_input(data):
    """Accept str or dict; return dict. Strip markdown code blocks if string."""
    if isinstance(data, dict):
        return data
    if not isinstance(data, str):
        raise ValueError("Data must be a string (JSON) or dict")
    text = data.strip()
    text = re.sub(r"^```(?:json|JSON)?\s*\n?", "", text, flags=re.IGNORECASE)
    text = re.sub(r"```\s*$", "", text, flags=re.MULTILINE)
    text = text.strip()
    return json.loads(text)


# ----- Market Analyzer -----


def get_market_analyzer_last_data() -> str:
    """Read last market analyzer report from Documents/market_analyzer_last_data.json. Returns empty string if missing."""
    path = DOCUMENTS_DIR / "market_analyzer_last_data.json"
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8")


def save_market_analyzer_last_data(data: str | dict) -> str:
    """Save market analyzer result to Documents/market_analyzer_last_data.json. Accepts JSON string or dict."""
    obj = _parse_json_input(data)
    path = DOCUMENTS_DIR / "market_analyzer_last_data.json"
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
    return f"Saved to {path}"


# ----- Value Estimator -----


def get_value_estimator_last_data() -> str:
    """Read last value estimator report from Documents/value_estimator_last_data.json. Returns empty string if missing."""
    path = DOCUMENTS_DIR / "value_estimator_last_data.json"
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8")


def save_value_estimator_last_data(data: str | dict) -> str:
    """Save value estimator result to Documents/value_estimator_last_data.json. Accepts JSON string or dict."""
    obj = _parse_json_input(data)
    path = DOCUMENTS_DIR / "value_estimator_last_data.json"
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
    return f"Saved to {path}"


# ----- Trend Tracker -----


def get_trend_tracker_last_data() -> str:
    """Read last trend tracker report from Documents/trend_tracker_last_data.json. Returns empty string if missing."""
    path = DOCUMENTS_DIR / "trend_tracker_last_data.json"
    if not path.exists():
        return ""
    return path.read_text(encoding="utf-8")


def save_trend_tracker_last_data(data: str | dict) -> str:
    """Save trend tracker result to Documents/trend_tracker_last_data.json. Accepts JSON string or dict."""
    obj = _parse_json_input(data)
    path = DOCUMENTS_DIR / "trend_tracker_last_data.json"
    path.write_text(json.dumps(obj, ensure_ascii=False, indent=2), encoding="utf-8")
    return f"Saved to {path}"
