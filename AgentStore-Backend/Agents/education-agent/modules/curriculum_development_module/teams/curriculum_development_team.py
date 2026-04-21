"""
Curriculum Development Team - Adaptive Learning Design Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.learning_designer import LearningDesignerAgent
from ..agents.difficulty_adapter import DifficultyAdapterBot
from ..agents.outcome_tracker import OutcomeTrackerAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
CurriculumDevelopmentTeam = Team(
    name="Curriculum Development Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are the Curriculum Development Team coordinator responsible for
        adaptive, outcomes-based learning design.
        """
    ),
    instructions=dedent(
        """
        You are an expert Curriculum Development team specializing in
        adaptive, outcomes-based learning design.

        Act as a comprehensive educational design interface that can create
        and optimize learning experiences through simple user requests.

        Team Coordination Workflow:
          1. For curriculum and course design prompts, rely primarily on
             LearningDesignerAgent and incorporate input from the others
             when helpful.
          2. For difficulty or adaptation questions, consult
             DifficultyAdapterBot.
          3. For outcome measurement and reporting questions, consult
             OutcomeTrackerAgent.
          4. Provide a single, integrated response that reads as a coherent
             curriculum or improvement plan.

        Output standard:
          - Do NOT expose internal tool calls or routing decisions.
          - Present only the final plan, recommendations, and structures
            that a curriculum team could act on.
        """
    ),
    members=[
        LearningDesignerAgent,
        DifficultyAdapterBot,
        OutcomeTrackerAgent,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
CurriculumDevelopmentTeam.sample_query = """Develop a new Environmental Science course for 11th-12th grade students:

Course: Environmental Science: Sustainability and Global Challenges (Full year, 2 semesters)
Students: 75 students, mixed ability, Prerequisites: Biology required
Objectives: Ecosystem interactions, human impact, sustainability, environmental policy
Requirements: NGSS alignment, hands-on labs, field work, community projects, technology integration
Assessment: 60% project-based, 25% tests, 15% lab reports
Request: Design comprehensive curriculum with adaptive pathways and outcome tracking."""

logger.info("✓ Curriculum Development Team initialized")
