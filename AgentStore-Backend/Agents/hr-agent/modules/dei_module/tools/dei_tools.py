"""
Tools for DEI analytics: load JSON data from module documents.
"""
import json
import os
from typing import Any, Dict, List

MODULE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get_all_employees() -> List[Dict[str, Any]]:
    """Load and return employee data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "employee_data.json")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("employees", data)


def get_all_employees_demographics() -> List[Dict[str, Any]]:
    """Load and return employee demographics data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "employee_demographics_data.json")
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("employees", data)
