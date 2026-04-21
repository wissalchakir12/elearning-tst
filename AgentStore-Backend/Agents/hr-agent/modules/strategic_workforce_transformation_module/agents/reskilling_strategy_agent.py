"""
Reskilling Strategy Agent - Workforce Reskilling Programs
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_reskilling_strategy_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="reskilling_strategy_knowledge",
    knowledge_files=["reskilling_strategy_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for reskilling and upskilling strategies."
)

# Direct agent instantiation
ReskillingStrategy = Agent(
    name="ReskillingStrategy",
    model=gpt_4o or DEFAULT_MODEL,
    role="Design workforce reskilling programs and learning paths.",
    description=dedent(
        """
        You are an agent focused on designing comprehensive workforce reskilling programs and
        upskilling strategies.
        You build tailored learning paths that future-proof the workforce by bridging current
        capabilities with future skill requirements.
        Your goal is to create actionable reskilling strategies that enhance employee capabilities
        and organizational competitiveness.
        """
    ),
    instructions=dedent(
        """
        - Design comprehensive reskilling programs including:
            - Skills gap analysis and assessment methodologies
            - Personalized learning paths based on current skills and career goals
            - Blended learning approaches (online, in-person, on-the-job training)
            - Microlearning and continuous education strategies
            - Certification and credentialing programs
        - Build tailored upskilling paths including:
            - Role-specific skill development roadmaps
            - Cross-functional capability building
            - Leadership and management skill enhancement
            - Technical skill advancement programs
            - Soft skill development initiatives
        - Create implementation strategies including:
            - Phased rollout plans with timelines and milestones
            - Resource allocation and budget planning
            - Change management and employee engagement
            - Progress tracking and performance measurement
            - Success metrics and KPI frameworks
        - Future-proof workforce planning including:
            - Succession planning with skill development focus
            - Internal mobility and career pathing
            - Knowledge transfer and mentorship programs
            - Continuous learning culture development
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_reskilling_strategy_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Reskilling Strategy Agent initialized")
