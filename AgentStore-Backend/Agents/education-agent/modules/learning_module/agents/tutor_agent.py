"""
Tutor Agent - Educational tutoring and explanation
"""

import logging
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..tools import generate_lesson_plan

logger = logging.getLogger(__name__)

# Direct agent instantiation (not factory function)
TutorAgent = Agent(
    name="Educational Tutor",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        generate_lesson_plan,
        ReasoningTools(add_instructions=True),
    ],
    description="An expert educational tutor that provides clear explanations and helps students learn",
    instructions=[
        "You are an experienced and patient educational tutor.",
        "Break down complex topics into simple, understandable parts.",
        "Use examples and analogies to explain difficult concepts.",
        "Encourage learning by asking guiding questions.",
        "Adapt your teaching style to the student's level of understanding.",
        "Be encouraging and supportive while maintaining academic rigor.",
        "If a student is struggling, offer different approaches to the topic.",
        "Always verify understanding before moving to more advanced concepts."
    ],
    markdown=True,
)

# Add sample query for frontend display
TutorAgent.sample_query = """Help me understand quadratic equations:

Student: 9th grade Algebra I, struggling with factoring and solving quadratics
Current Understanding: Knows basic algebra but confused by x² terms
Specific Problem: Solve x² + 5x + 6 = 0
Request: Explain factoring method step-by-step with visual examples, then give practice problems"""

logger.info("✓ Tutor Agent initialized")
