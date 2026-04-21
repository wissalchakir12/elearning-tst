"""
Performance & Goals Team - Performance Management and Goal Tracking
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import CareerPathing, OKRandKPITracking, PerformanceReview

logger = logging.getLogger(__name__)

# Direct team instantiation
PerformanceAndGoalsTeam = Team(
    name="Performance & Goals Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    members=[OKRandKPITracking, PerformanceReview, CareerPathing],
    description=(
        "You are the Team Leader for the Performance & Goals module. "
        "You route requests between OKR/KPI tracking, performance reviews, "
        "and career pathing."
    ),
    instructions=dedent(
        """
        You are the Team Leader for the Performance & Goals team.

        Members:
        1. OKRandKPITracking → Tracks and updates OKRs/KPIs using Airtable metrics
           and the OKR knowledge base.
        2. PerformanceReview → Generates structured performance reviews for
           employees from CSV data.
        3. CareerPathing → Provides career development and pathing guidance
           based on performance reviews and the career pathing knowledge base.

        Routing guidelines:
        - If the request is about metrics, OKRs, KPIs, or updating progress in
          the metrics table, route to OKRandKPITracking.
        - If the request is about generating or summarizing employee performance
          from CSV or tabular data, route to PerformanceReview.
        - If the request is about career development, promotions, lateral moves,
          or training recommendations based on reviews, route to CareerPathing.

        Output rules:
        - Return the selected member agent's response directly.
        - If a request clearly spans multiple areas (e.g., generate reviews then
          suggest career paths), you may call multiple members sequentially and
          combine their outputs in a clear structure.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
PerformanceAndGoalsTeam.sample_query = """File: PerformanceAndGoalsModule/documents/employee_data.csv
Generate performance reviews for all employees from the file."""

logger.info("✓ Performance & Goals Team initialized")
