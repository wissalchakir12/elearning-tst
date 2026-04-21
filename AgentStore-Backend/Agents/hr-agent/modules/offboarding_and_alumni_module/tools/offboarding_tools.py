"""
Tools for offboarding and alumni: load exit interview, knowledge transfer, and alumni network data from module documents.
"""
import json
import os
from typing import Any, List

MODULE_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def get_exit_interview_data() -> List[Any]:
    """Load and return exit interview data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "exit_interview_data.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_knowledge_transfer_data() -> List[Any]:
    """Load and return knowledge transfer data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "knowledge_transfer_data.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def get_alumni_network_data() -> List[Any]:
    """Load and return alumni network data from documents."""
    path = os.path.join(MODULE_ROOT, "documents", "alumni_network_data.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)
