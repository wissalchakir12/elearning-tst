"""
Learning Team - Educational Support Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents.tutor_agent import TutorAgent
from ..agents.quiz_agent import QuizAgent

logger = logging.getLogger(__name__)

# Direct team instantiation with member agents
LearningTeam = Team(
    name="Learning Team",
    mode="route",
    model=gpt_4o_mini or DEFAULT_MODEL,
    description=dedent(
        """
        You are the Learning Team coordinator managing educational tutoring
        and assessment services.
        """
    ),
    instructions=dedent(
        """
        You coordinate a team of educational specialists to support student
        learning and assessment.

        Your Team Members:
          1. Educational Tutor - Provides explanations, tutoring, and learning
             support.
          2. Quiz Generator - Creates assessments and quizzes to test knowledge.

        Routing Strategy:
          - Route tutoring, explanation, and learning help to Educational Tutor.
          - Assign quiz creation and assessment generation to Quiz Generator.

        When to Use Each Agent:
          - Use Educational Tutor for: Explaining concepts, breaking down complex
            topics, providing learning support, answering student questions.
          - Use Quiz Generator for: Creating practice quizzes, generating
            assessments, testing knowledge, providing study materials.

        Communication:
          - Focus on clear, understandable educational support.
          - Adapt to the student's learning level and style.
          - Encourage active learning and knowledge application.
        """
    ),
    members=[
        TutorAgent,
        QuizAgent,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
LearningTeam.sample_query = """Help me understand photosynthesis and test my knowledge:

Topic: Photosynthesis for 9th grade Biology
Student Level: Struggling with the concept, needs clear explanation
Request: Explain how plants convert sunlight to energy, then create a quiz to test understanding
Include: Simple diagrams, real-world examples, and 5-question quiz with explanations"""

logger.info("✓ Learning Team initialized")
