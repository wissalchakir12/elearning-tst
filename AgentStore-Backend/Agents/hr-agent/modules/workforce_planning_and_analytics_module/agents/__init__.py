"""Workforce Planning and Analytics Module Agents"""

from .workforce_forecaster_agent import WorkforceForecaster
from .people_analytics_agent import PeopleAnalytics
from .compensation_benchmark_agent import CompensationBenchmark

__all__ = [
    'WorkforceForecaster',
    'PeopleAnalytics',
    'CompensationBenchmark',
]
