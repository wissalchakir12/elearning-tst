"""
Employee Relations and Conflict Resolution Module

This module handles workplace conflict resolution, employee relations tracking,
and cultural risk detection within the HR agent system.
"""

from .agents import (
    ConflictResolution,
    EmployeeRelationsAgent,
    CultureInsights,
)

from .teams import (
    EmployeeRelationsAndConflictResolutionManager,
)

__all__ = [
    # Agents
    "ConflictResolution",
    "EmployeeRelationsAgent",
    "CultureInsights",
    # Teams
    "EmployeeRelationsAndConflictResolutionManager",
]
