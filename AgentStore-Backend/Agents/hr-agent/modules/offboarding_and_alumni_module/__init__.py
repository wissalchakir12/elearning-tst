"""
Offboarding and Alumni Module for HR Agent
Employee departure management, knowledge transfer, and alumni relationship management.
"""

from .agents import (
    KnowledgeTransferer,
    AlumniNetworker,
    ExitInterviewer,
)
from .teams import (
    OffboardingAndAlumniManager,
)

__all__ = [
    'KnowledgeTransferer',
    'AlumniNetworker',
    'ExitInterviewer',
    'OffboardingAndAlumniManager',
]
