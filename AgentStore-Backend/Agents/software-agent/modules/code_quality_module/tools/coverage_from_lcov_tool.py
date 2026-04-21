from typing import Any, Dict


def coverage_from_lcov_tool(lcov_text: str) -> Dict[str, Any]:
    """
    Compute a line coverage summary from an lcov.info file.
    Returns: {"line_pct": float, "lines_total": int, "lines_covered": int}
    """
    if not lcov_text:
        return {"line_pct": 0.0, "lines_total": 0, "lines_covered": 0}
    total, covered = 0, 0
    for line in lcov_text.splitlines():
        if line.startswith("DA:"):
            try:
                _, rest = line.split("DA:", 1)
                _, count = rest.split(",")
                total += 1
                if int(count) > 0:
                    covered += 1
            except Exception:
                continue
    pct = (covered / total * 100.0) if total else 0.0
    return {"line_pct": round(pct, 2), "lines_total": total, "lines_covered": covered}

