"""
Academic Support Module Tools
Custom tools for tutoring, progress tracking, and risk identification
"""

from .tutoring_tools import analyze_student_performance, create_tutoring_plan
from .progress_tools import calculate_grade_trends, track_attendance_patterns
from .risk_tools import assess_student_risk, generate_intervention_plan

__all__ = [
    # Tutoring tools
    'analyze_student_performance',
    'create_tutoring_plan',
    # Progress tracking tools
    'calculate_grade_trends',
    'track_attendance_patterns',
    # Risk assessment tools
    'assess_student_risk',
    'generate_intervention_plan',
]
