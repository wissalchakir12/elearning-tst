import re
from typing import Any, Dict, List


_STACK_PATTERNS = [
    re.compile(r'File "([^"]+)", line (\d+), in ([^\n]+)'),  # Python
    re.compile(r"at ([\w./-]+):(\d+):\d+"),  # JS/TS
    re.compile(r"at ([\w.$/\\-]+)\(([\w./-]+):(\d+)\)"),  # Java
]


def parse_stacktrace_tool(text: str) -> Dict[str, Any]:
    """
    Extract file/line/symbol triples from mixed-language stack traces.
    Returns: {"items":[{"file","line","symbol"}]}
    """
    items: List[Dict[str, Any]] = []
    if not text:
        return {"items": items}
    for pat in _STACK_PATTERNS:
        for m in pat.finditer(text):
            g = m.groups()
            if len(g) == 3 and str(g[1]).isdigit():
                items.append({"file": g[0], "line": int(g[1]), "symbol": g[2]})
            elif len(g) == 2 and str(g[1]).isdigit():
                items.append({"file": g[0], "line": int(g[1]), "symbol": ""})
            elif len(g) == 3 and str(g[2]).isdigit():
                items.append({"file": g[1], "line": int(g[2]), "symbol": g[0]})
    return {"items": items}

