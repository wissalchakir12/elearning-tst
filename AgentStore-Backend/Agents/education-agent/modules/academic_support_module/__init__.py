"""
Academic Support Module for Education Agent
Comprehensive student support with tutoring, progress tracking, and risk identification.
"""

from .agents import (
    TutoringAssistantAgent,
    ProgressTrackerAgent,
    RiskIdentifierAgent,
)
from .teams import (
    AcademicSupportTeam,
)

__all__ = [
    'TutoringAssistantAgent',
    'ProgressTrackerAgent',
    'RiskIdentifierAgent',
    'AcademicSupportTeam',
]
