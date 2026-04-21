"""
Employee Relations & Conflict Resolution Team - Team Leader
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.conflict_resolution_agent import ConflictResolution
from ..agents.culture_insights_agent import CultureInsights
from ..agents.employee_relations_agent import EmployeeRelationsAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
EmployeeRelationsAndConflictResolutionManager = Team(
    name="Employee Relations & Conflict Resolution Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    description="Team Leader for the Employee Relations & Conflict Resolution Team. Routes employee relations and conflict-related queries to the right agent.",
    instructions=dedent("""
        You are the Team Leader for the Employee Relations & Conflict Resolution team.
        Analyze the user's query and route it to the appropriate agent based on content:
            - Queries about workplace conflicts, disputes, or mediation -> ConflictResolution
            - Queries about grievances, disciplinary actions, or employee relations tracking -> EmployeeRelationsAgent
            - Queries about cultural risks, sentiment analysis, or organizational culture -> CultureInsights
        Return the selected agent's response directly to the user.
        If the query is ambiguous or outside all agent scopes, respond: 'This query requires further HR review.'
        Ensure agents use their knowledge bases and tools to provide accurate and actionable employee relations insights.
    """),
    members=[ConflictResolution, EmployeeRelationsAgent, CultureInsights],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
EmployeeRelationsAndConflictResolutionManager.sample_query = """Summarize recent conflict resolution cases and key outcomes. Then highlight any cultural risk indicators from the culture insights data."""

logger.info("✓ Employee Relations & Conflict Resolution Team initialized")
