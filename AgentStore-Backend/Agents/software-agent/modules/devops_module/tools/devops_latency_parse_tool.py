import re
from typing import Any, Dict


def devops_latency_parse_tool(text: str) -> Dict[str, Any]:
    """
    Extract p50/p95/p99 latencies from lines like 'latency=123ms' or 'p95=250ms'.
    Returns: {"p50":..., "p95":..., "p99":..., "latency":...}
    """
    vals: Dict[str, int] = {}
    for key in ["p50", "p95", "p99", "latency"]:
        m = re.search(rf"{key}\s*=\s*(\d+)\s*ms", text or "", re.IGNORECASE)
        if m:
            vals[key.upper()] = int(m.group(1))
    return {
        "p50": vals.get("P50"),
        "p95": vals.get("P95"),
        "p99": vals.get("P99"),
        "latency": vals.get("LATENCY"),
    }

