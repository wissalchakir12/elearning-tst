"""
Resource Management Module for Education Agent
Facility allocation, maintenance coordination, and event planning.
"""

from .agents import (
    ResourceAllocatorAgent,
    FacilityManagerBot,
    EventPlannerAgent,
)
from .teams import (
    ResourceManagementTeam,
)

__all__ = [
    'ResourceAllocatorAgent',
    'FacilityManagerBot',
    'EventPlannerAgent',
    'ResourceManagementTeam',
]
