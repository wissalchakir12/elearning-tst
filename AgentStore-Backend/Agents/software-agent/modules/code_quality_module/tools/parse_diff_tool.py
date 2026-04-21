from typing import List, Dict, Any, Optional


def parse_diff_tool(diff_text: str) -> Dict[str, Any]:
    """
    Parse a .diff/.patch text into structured hunks.
    Returns: {"hunks":[{"file","header","added","removed","snippet"}]}
    """
    if not diff_text:
        return {"hunks": []}

    hunks: List[Dict[str, Any]] = []
    lines = diff_text.splitlines()
    cur_file: Optional[str] = None
    header = ""
    added: List[str] = []
    removed: List[str] = []
    snippet: List[str] = []

    def commit() -> None:
        nonlocal hunks, cur_file, header, added, removed, snippet
        if cur_file and (added or removed or snippet):
            hunks.append(
                {
                    "file": cur_file,
                    "header": header,
                    "added": added[:],
                    "removed": removed[:],
                    "snippet": "\n".join(snippet[-40:]),
                }
            )
        header, added, removed, snippet = "", [], [], []

    for ln in lines:
        if ln.startswith("diff --git "):
            commit()
            cur_file = None
        if ln.startswith("+++ ") or ln.startswith("--- "):
            if ln.startswith("+++ b/"):
                cur_file = ln[6:]
            elif ln.startswith("+++ "):
                cur_file = ln[4:]
        elif ln.startswith("@@ "):
            header = ln
        else:
            if ln.startswith("+"):
                added.append(ln[1:])
            elif ln.startswith("-"):
                removed.append(ln[1:])
            snippet.append(ln)

    commit()
    return {"hunks": hunks}

