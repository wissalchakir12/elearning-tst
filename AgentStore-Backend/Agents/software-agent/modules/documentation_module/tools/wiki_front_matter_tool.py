import re
from typing import Any, Dict

try:
    import yaml
except ImportError:  # optional
    yaml = None


def wiki_front_matter_tool(md_text: str) -> Dict[str, Any]:
    """
    Parse YAML front matter from a Markdown page (--- ... ---).
    Returns: {"front_matter": dict or None}
    """
    if not md_text:
        return {"front_matter": None}
    m = re.match(r"^---\n(.*?)\n---\n", md_text, re.DOTALL)
    if not m:
        return {"front_matter": None}
    if yaml is None:
        return {"front_matter": None}
    try:
        data = yaml.safe_load(m.group(1))
        return {"front_matter": data}
    except Exception:
        return {"front_matter": None}

