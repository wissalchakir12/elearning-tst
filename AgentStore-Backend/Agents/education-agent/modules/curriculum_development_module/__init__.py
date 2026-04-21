"""
Curriculum Development Module for Education Agent
Adaptive curriculum creation, difficulty adjustment, and learning outcome tracking.
"""

from .agents import (
    LearningDesignerAgent,
    DifficultyAdapterBot,
    OutcomeTrackerAgent,
)
from .teams import (
    CurriculumDevelopmentTeam,
)

__all__ = [
    'LearningDesignerAgent',
    'DifficultyAdapterBot',
    'OutcomeTrackerAgent',
    'CurriculumDevelopmentTeam',
]
