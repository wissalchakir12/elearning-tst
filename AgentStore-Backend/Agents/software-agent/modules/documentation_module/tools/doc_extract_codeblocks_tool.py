import re
from typing import Any, Dict, List


def doc_extract_codeblocks_tool(md_text: str) -> Dict[str, Any]:
    """
    Extract fenced code blocks (```lang ...```) from Markdown.
    Returns: {"blocks":[{"lang","code"}]}
    """
    blocks: List[Dict[str, Any]] = []
    for m in re.finditer(r"```([\w+-]*)\n(.*?)```", md_text or "", re.DOTALL):
        lang = m.group(1) or ""
        code = m.group(2).strip()
        blocks.append({"lang": lang, "code": code})
    return {"blocks": blocks}

