"""
Workforce Planning and Analytics Module for HR Agent
Workforce forecasting, people analytics, and compensation benchmarking.
"""

from .agents import (
    WorkforceForecaster,
    PeopleAnalytics,
    CompensationBenchmark,
)
from .teams import (
    HRIntelligenceTeam,
)

__all__ = [
    'WorkforceForecaster',
    'PeopleAnalytics',
    'CompensationBenchmark',
    'HRIntelligenceTeam',
]
