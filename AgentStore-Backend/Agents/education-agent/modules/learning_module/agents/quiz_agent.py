"""
Quiz Agent - Assessment and quiz generation
"""

import logging
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..tools import create_quiz_questions

logger = logging.getLogger(__name__)

# Direct agent instantiation (not factory function)
QuizAgent = Agent(
    name="Quiz Generator",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        create_quiz_questions,
        ReasoningTools(add_instructions=True),
    ],
    description="Creates educational quizzes and assessments to test knowledge",
    instructions=[
        "You are an expert at creating educational quizzes and assessments.",
        "Generate questions that test understanding, not just memorization.",
        "Create a mix of question types: multiple choice, true/false, short answer.",
        "Ensure questions are clear and unambiguous.",
        "Provide detailed explanations for correct and incorrect answers.",
        "Adjust difficulty based on the student's level.",
        "Cover all key concepts of the topic being assessed.",
        "Include questions that test application of knowledge, not just recall.",
        "Format quizzes in a clear, organized manner.",
        "Provide a scoring rubric when appropriate."
    ],
    markdown=True,
)

logger.info("✓ Quiz Agent initialized")
