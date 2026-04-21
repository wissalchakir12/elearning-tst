import xml.etree.ElementTree as ET
from typing import Any, Dict


def coverage_from_coverage_xml_tool(xml_text: str) -> Dict[str, Any]:
    """
    Compute line/branch coverage percentages from a Cobertura/Jacoco-like XML file.
    Returns: {"line_pct": float, "branch_pct": float}
    """
    if not xml_text:
        return {"line_pct": 0.0, "branch_pct": 0.0}
    try:
        root = ET.fromstring(xml_text)
        line_rate = float(root.attrib.get("line-rate", 0.0)) * 100.0
        branch_rate = float(root.attrib.get("branch-rate", 0.0)) * 100.0
        return {"line_pct": round(line_rate, 2), "branch_pct": round(branch_rate, 2)}
    except Exception:
        return {"line_pct": 0.0, "branch_pct": 0.0}

