"""
Enrollment & Registration Module for Education Agent
Student application processing, course enrollment, and schedule coordination.
"""

from .agents import (
    ApplicationProcessorBot,
    RegistrationManagerAgent,
    ScheduleCoordinatorBot,
)
from .teams import (
    EnrollmentAndRegistrationTeam,
)

__all__ = [
    'ApplicationProcessorBot',
    'RegistrationManagerAgent',
    'ScheduleCoordinatorBot',
    'EnrollmentAndRegistrationTeam',
]
