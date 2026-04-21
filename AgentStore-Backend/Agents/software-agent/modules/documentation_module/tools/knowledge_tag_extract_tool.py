import re
from typing import Any, Dict, List


def knowledge_tag_extract_tool(text: str) -> Dict[str, Any]:
    """
    Extract simple tags/keywords (frequent words >3 letters, with minimal EN/FR stop-words).
    Returns: {"tags":[...]}
    """
    stop = set(
        "the and of to a in for on with les des aux une un et ou de la le du".split()
    )
    words = re.findall(r"[a-zA-Z]{4,}", text or "")
    freq: Dict[str, int] = {}
    for w in words:
        lw = w.lower()
        if lw in stop:
            continue
        freq[lw] = freq.get(lw, 0) + 1
    tags: List[str] = [k for k, v in sorted(freq.items(), key=lambda x: -x[1])[:15]]
    return {"tags": tags}

