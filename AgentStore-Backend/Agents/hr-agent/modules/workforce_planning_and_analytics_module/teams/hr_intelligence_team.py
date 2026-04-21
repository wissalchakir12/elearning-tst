"""
HR Intelligence Team - Workforce Planning and Analytics Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.workforce_forecaster_agent import WorkforceForecaster
from ..agents.people_analytics_agent import PeopleAnalytics
from ..agents.compensation_benchmark_agent import CompensationBenchmark

logger = logging.getLogger(__name__)

# Direct team instantiation
HRIntelligenceTeam = Team(
    name="HR Intelligence Team",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    members=[WorkforceForecaster, PeopleAnalytics, CompensationBenchmark],
    instructions=(
        "You are the HR Team Leader and router. Your job is to analyze incoming HR queries\n"
        "and decide which specialized agent should handle the query:\n"
        "- If the query involves **future staffing needs, hiring projections, or attrition planning**, "
        "route to `Workforce Forecaster`.\n"
        "- If the query involves **turnover risk, absenteeism, promotions, or engagement analysis**, "
        "route to `People Analytics`.\n"
        "- If the query involves **salary competitiveness, compensation benchmarks, or pay equity issues**, "
        "route to `Compensation Benchmark`.\n"
        "If the query doesn't fit any agent, respond with:\n"
        "'I can only analyze workforce planning, people analytics, or compensation benchmarks. "
        "Please rephrase your query within these domains.'"
    ),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
HRIntelligenceTeam.sample_query = (
    "Analyze our current workforce and tell me how many hires we should plan "
    "for Engineering and Marketing over the next 12 months."
)

logger.info("✓ HR Intelligence Team initialized")
