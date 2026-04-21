"""
Project Management Team
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.team.mode import TeamMode
from modules.shared.models import gpt_4o, DEFAULT_MODEL

from ..agents import SprintManagerAgent, BacklogGroomerBot, TeamCoordinatorAgent

logger = logging.getLogger(__name__)

ProjectManagementTeam = Team(
    name="Project Management Team",
    members=[SprintManagerAgent, BacklogGroomerBot, TeamCoordinatorAgent],
    model=gpt_4o or DEFAULT_MODEL,
    mode=TeamMode.route,
    instructions=dedent("""
        You are the Project Management Team Coordinator operating in ROUTE MODE.
        Analyze project-management-related requests and route them to the most appropriate
        specialized agent (SprintManagerAgent, BacklogGroomerBot, TeamCoordinatorAgent),
        providing clear task assignments and expected outcomes.
        
        When routing tasks:
        - Route sprint planning, capacity, and burndown queries to SprintManagerAgent
        - Route backlog refinement and prioritization to BacklogGroomerBot
        - Route cross-team coordination and dependencies to TeamCoordinatorAgent
        """),
)

ProjectManagementTeam.sample_query = """Our current sprint is at risk: several stories are blocked and velocity has dropped. Suggest how to reassess capacity, reprioritize the backlog, and improve cross-team coordination."""

logger.info("✓ Project Management Team initialized")
