import json
import os
from typing import Any, Dict, List


MODULE_ROOT = os.path.dirname(os.path.dirname(__file__))


def get_all_employees_wellbeing() -> List[Dict[str, Any]]:
    """
    Load structured employee wellbeing data for the WellbeingCoach agent.
    """

    path = os.path.join(
        MODULE_ROOT,
        "documents",
        "employee_wellbeing_data.json",
    )
    with open(path, "r") as f:
        return json.load(f)


def get_workload_analytics() -> List[Dict[str, Any]]:
    """
    Load workload analytics data for the WorkLifeBalance agent.
    """

    path = os.path.join(
        MODULE_ROOT,
        "documents",
        "workload_analytics_data.json",
    )
    with open(path, "r") as f:
        return json.load(f)


def get_engagement_metrics() -> List[Dict[str, Any]]:
    """
    Load engagement metrics data for the EngagementAdvisor agent.
    """

    path = os.path.join(
        MODULE_ROOT,
        "documents",
        "engagement_metrics_data.json",
    )
    with open(path, "r") as f:
        return json.load(f)
