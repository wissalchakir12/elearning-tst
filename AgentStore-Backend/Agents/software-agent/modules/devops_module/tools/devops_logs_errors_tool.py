import re
from typing import Any, Dict, List


def devops_logs_errors_tool(log_text: str) -> Dict[str, Any]:
    """
    Aggregate errors by pattern from logs (stack, ERROR, Exception, CRITICAL).
    Returns: {"top_errors":[{"pattern","count"}]}
    """
    if not log_text:
        return {"top_errors": []}
    patterns = [
        r"ERROR[: ]+([^\n]+)",
        r"Exception[: ]+([^\n]+)",
        r"CRITICAL[: ]+([^\n]+)",
    ]
    counts: Dict[str, int] = {}
    for pat in patterns:
        for m in re.finditer(pat, log_text):
            msg = m.group(1).strip()
            counts[msg] = counts.get(msg, 0) + 1
    top: List[Dict[str, Any]] = [
        {"pattern": k, "count": v} for k, v in sorted(counts.items(), key=lambda x: -x[1])
    ][:20]
    return {"top_errors": top}

