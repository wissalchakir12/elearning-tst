"""
Strategic Workforce Transformation Team - Workforce Planning and Transformation
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.future_skills_agent import FutureSkills
from ..agents.reskilling_strategy_agent import ReskillingStrategy
from ..agents.organizational_design_agent import OrganizationalDesign

logger = logging.getLogger(__name__)

# Direct team instantiation
StrategicWorkforceTransformationTeam = Team(
    name="Strategic Workforce Transformation Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    members=[FutureSkills, ReskillingStrategy, OrganizationalDesign],
    description=(
        "You are the Team Leader for the Strategic Workforce Transformation Team. "
        "Your role is to act as a smart router for all strategic workforce planning "
        "and transformation queries."
    ),
    instructions=dedent(
        """
        You are the Team Leader for the Strategic Workforce Transformation team.
        Analyze the user's query and route it to the appropriate agent based on content:
            - Queries about future skills, talent demand, industry trends, or skill forecasting → FutureSkills
            - Queries about reskilling programs, upskilling strategies, or learning paths → ReskillingStrategy
            - Queries about organizational structure, role design, or automation integration → OrganizationalDesign
        Return the selected agent's response directly to the user.
        If the query is ambiguous or outside all agent scopes, respond: 'This query requires further strategic planning review.'
        Always ensure agents use their knowledge bases and tools to provide current and actionable strategic insights.
        """
    ),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
StrategicWorkforceTransformationTeam.sample_query = """Analyze our current and future workforce transformation opportunities. Based on the future skills forecasts, reskilling programs, and organizational design data, propose a strategic workforce transformation roadmap for the next 18–24 months."""

logger.info("✓ Strategic Workforce Transformation Team initialized")
