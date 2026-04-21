import xml.etree.ElementTree as ET
from typing import Any, Dict


def devops_junit_summary_tool(xml_text: str) -> Dict[str, Any]:
    """
    Summarize a JUnit XML report: tests, failures, errors, skipped.
    Returns: {"tests": int, "failures": int, "errors": int, "skipped": int}
    """
    if not xml_text:
        return {"tests": 0, "failures": 0, "errors": 0, "skipped": 0}
    try:
        root = ET.fromstring(xml_text)
        if root.tag.endswith("testsuite"):
            return {
                "tests": int(root.attrib.get("tests", 0)),
                "failures": int(root.attrib.get("failures", 0)),
                "errors": int(root.attrib.get("errors", 0)),
                "skipped": int(root.attrib.get("skipped", 0)),
            }
        total = {"tests": 0, "failures": 0, "errors": 0, "skipped": 0}
        for ts in root.findall(".//testsuite"):
            total["tests"] += int(ts.attrib.get("tests", 0))
            total["failures"] += int(ts.attrib.get("failures", 0))
            total["errors"] += int(ts.attrib.get("errors", 0))
            total["skipped"] += int(ts.attrib.get("skipped", 0))
        return total
    except Exception:
        return {"tests": 0, "failures": 0, "errors": 0, "skipped": 0}

