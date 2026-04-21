"""
Learning & Development Team - Personalized Learning Paths
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import LearningCoachAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
LnDTeam = Team(
    name="Learning & Development Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    members=[LearningCoachAgent],
    description="Assists HR and L&D in creating personalized learning paths for employees based on skills, career goals, and company L&D knowledge.",
    instructions=dedent("""
        - Receive requests for learning paths or L&D recommendations (employee skills, career goals, performance gaps, role, department).
        - Delegate to the Learning Coach Agent to build a structured learning path using the company L&D knowledge base.
        - Return a single, clear response with the learning path and skill-gap summary.
        - If the request is not related to learning paths or L&D, respond that you can only help with L&D and learning path questions.
    """),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
LnDTeam.sample_query = """Employee Name: Sarah Ahmed
Employee ID: E1023
Position: Software Engineer
Department: Technology
Current Skills: Python, HTML, CSS, SQL
Career Goals: Full Stack Developer with AI/ML capabilities
Performance Gaps: Django, REST APIs, Machine Learning, Data Visualization
Experience Level: 2 years
Availability: 10 hours per week for learning

Create a personalized learning path for this employee."""

logger.info("✓ Learning & Development Team initialized")
