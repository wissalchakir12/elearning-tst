"""
Wellbeing & Employee Experience Team - Coordinating wellness, work-life balance, and engagement
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.wellbeing_coach import WellbeingCoach
from ..agents.work_life_balance import WorkLifeBalance
from ..agents.engagement_advisor import EngagementAdvisor

logger = logging.getLogger(__name__)

# Direct team instantiation
WellbeingAndEmployeeExperienceTeam = Team(
    name="Wellbeing & Employee Experience Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    instructions=dedent(
        """
        You are the Team Leader for the Wellbeing & Employee Experience Team.
        
        Routing rules:
          - Queries about wellness programs, fitness, nutrition, mental health, or stress management ->
            WellbeingCoach.
          - Queries about workload monitoring, overtime, leave usage, or burnout prevention ->
            WorkLifeBalance.
          - Queries about employee engagement, communication sentiment, or experience trends ->
            EngagementAdvisor.
        
        For each user request:
          - Choose the single most appropriate agent based on the content.
          - Return only that agent's response directly to the user.
          - If the query is ambiguous or outside all agent scopes, respond: 'This query requires further HR review.'
          - Always ensure agents use their knowledge bases and tools to provide accurate and actionable wellness and engagement insights.
        """
    ),
    members=[
        WellbeingCoach,
        WorkLifeBalance,
        EngagementAdvisor,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
WellbeingAndEmployeeExperienceTeam.sample_query = """Based on our wellbeing and engagement data, who is at highest risk of burnout and what wellness or work-life balance actions do you recommend?"""

logger.info("✓ Wellbeing & Employee Experience Team initialized")
