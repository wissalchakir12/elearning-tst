"""
Future Skills Agent - Future-Critical Skills and Talent Demands
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_future_skills_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="future_skills_knowledge",
    knowledge_files=["future_skills_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for future-critical skills and talent demands."
)

# Direct agent instantiation
FutureSkills = Agent(
    name="FutureSkills",
    model=gpt_4o or DEFAULT_MODEL,
    role="Identify future-critical skills and talent demands.",
    description=dedent(
        """
        You are an agent focused on identifying future-critical skills by analyzing industry trends,
        emerging technologies, and talent market demands.
        You benchmark talent requirements against industry standards and predict skill gaps that
        organizations need to address.
        Your goal is to provide strategic insights into the skills that will be most valuable in the
        future workforce.
        """
    ),
    instructions=dedent(
        """
        - Analyze industry trends and emerging technologies to identify critical future skills
          including:
            - Technical skills (AI, machine learning, data science, cybersecurity, cloud computing)
            - Digital literacy and automation skills
            - Soft skills (emotional intelligence, creativity, critical thinking, adaptability)
            - Leadership and management capabilities for the digital age
            - Cross-functional and interdisciplinary competencies
        - Benchmark talent demand across industries and roles:
            - Skill shortage analysis by function and geography
            - Compensation trends for emerging skills
            - Time-to-hire metrics for critical roles
            - Skills-based hiring trends
        - Generate future skills forecasts including:
            - 1-year, 3-year, and 5-year skill demand predictions
            - Industry-specific skill evolution roadmaps
            - Skill obsolescence risk assessments
            - Investment priorities for skill development
        - Provide actionable recommendations for talent strategy and workforce planning.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_future_skills_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Future Skills Agent initialized")
