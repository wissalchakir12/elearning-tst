"""
Communication Module for Education Agent
Parent-school communication, meeting coordination, and progress reporting.
"""

from .agents import (
    MeetingCoordinatorBot,
    ProgressReporterAgent,
    ParentPortalBot,
)
from .teams import (
    CommunicationTeam,
)

__all__ = [
    'MeetingCoordinatorBot',
    'ProgressReporterAgent',
    'ParentPortalBot',
    'CommunicationTeam',
]
