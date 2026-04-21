"""
Code Quality Management Team
"""

import logging
from textwrap import dedent
from agno.team import Team
from modules.shared.models import gpt_4o, DEFAULT_MODEL

from ..agents import CodeReviewerBot, BugDetectorAgent, StandardsEnforcerBot

logger = logging.getLogger(__name__)

CodeQualityTeam = Team(
    name="Code Quality Management Team",
    members=[CodeReviewerBot, BugDetectorAgent, StandardsEnforcerBot],
    model=gpt_4o or DEFAULT_MODEL,
    instructions=dedent("""
        You are the Code Quality Management Team Coordinator. Coordinate the specialized
        agents (CodeReviewerBot, BugDetectorAgent, StandardsEnforcerBot) to provide
        integrated, high-quality code review, bug analysis, and standards enforcement.
        
        When delegating work:
        - Route code reviews to CodeReviewerBot
        - Route bug investigation to BugDetectorAgent
        - Route compliance and coverage checks to StandardsEnforcerBot
        
        Synthesize results from all agents into cohesive reports.
        """),
)

CodeQualityTeam.sample_query = """Review this pull request: it adds a new endpoint without tests and introduces a raw SQL query built from user input."""

logger.info("✓ Code Quality Team initialized")
