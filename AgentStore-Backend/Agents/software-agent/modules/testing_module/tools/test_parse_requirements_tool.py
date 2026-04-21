import re
from typing import Any, Dict


def test_parse_requirements_tool(text: str) -> Dict[str, Any]:
    """
    Extrait des 'requirements' simples depuis un doc (lignes commençant par REQ-...:).
    Returns: {"requirements":[{"id","text"}]}
    """
    reqs = []
    for m in re.finditer(r"^(REQ[-_]\w+)\s*:\s*(.+)$", text or "", re.MULTILINE):
        reqs.append({"id": m.group(1), "text": m.group(2).strip()})
    return {"requirements": reqs}
