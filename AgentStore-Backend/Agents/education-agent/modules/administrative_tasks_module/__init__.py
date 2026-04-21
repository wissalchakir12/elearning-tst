"""
Administrative Tasks Module for Education Agent
School administration with AI grading, communications, and workflow automation.
"""

from .agents import (
    GradingAssistantAgent,
    CommunicationManagerAgent,
    RequestProcessorAgent,
)
from .teams import (
    AdministrativeTasksTeam,
)

__all__ = [
    'GradingAssistantAgent',
    'CommunicationManagerAgent',
    'RequestProcessorAgent',
    'AdministrativeTasksTeam',
]
