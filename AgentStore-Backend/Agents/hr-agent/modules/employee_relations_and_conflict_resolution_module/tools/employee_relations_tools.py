"""
Tools for employee relations and conflict resolution: load JSON data from module documents.
"""
import json
import os
from typing import Any, List

MODULE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get_conflict_resolution_data() -> List[Any]:
    """Load and return conflict resolution data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "conflict_resolution_data.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_employee_relations_data() -> List[Any]:
    """Load and return employee relations data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "employee_relations_data.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_culture_insights_data() -> List[Any]:
    """Load and return culture insights data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "culture_insights_data.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
