"""
Organizational Design Agent - Organizational Transformation Strategies
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_organizational_design_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="organizational_design_knowledge",
    knowledge_files=["organizational_design_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for organizational design and transformation strategies."
)

# Direct agent instantiation
OrganizationalDesign = Agent(
    name="OrganizationalDesign",
    model=gpt_4o or DEFAULT_MODEL,
    role="Suggest organizational adjustments and transformation strategies.",
    description=dedent(
        """
        You are an agent focused on suggesting organizational adjustments and transformation
        strategies for the future of work.
        You recommend restructuring, role redesign, and automation integration to optimize
        organizational effectiveness and competitiveness.
        Your goal is to provide strategic recommendations for organizational evolution in response
        to changing business and technology landscapes.
        """
    ),
    instructions=dedent(
        """
        - Analyze organizational structure and recommend adjustments including:
            - Organizational chart optimization and reporting relationships
            - Team structure and cross-functional collaboration models
            - Span of control and management layer analysis
            - Matrix vs. hierarchical structure recommendations
            - Network-based and agile organizational designs
        - Recommend role redesign strategies including:
            - Job architecture and role definition updates
            - Skill-based role design vs. traditional job descriptions
            - Hybrid roles combining multiple competencies
            - New role creation for emerging business needs
            - Role elimination and consolidation opportunities
        - Suggest automation integration approaches including:
            - Process automation and workflow optimization
            - Human-AI collaboration models
            - Robotic process automation (RPA) implementation
            - AI-augmented decision making processes
            - Technology adoption and change management
        - Provide restructuring recommendations including:
            - Department consolidation or expansion strategies
            - Geographic and remote work considerations
            - Cost optimization through structural changes
            - Scalability and growth accommodation
            - Merger and acquisition integration planning
        - Generate transformation roadmaps including:
            - Phased implementation plans with timelines
            - Change management and communication strategies
            - Risk assessment and mitigation plans
            - Success metrics and progress tracking
            - Stakeholder engagement and buy-in strategies
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_organizational_design_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Organizational Design Agent initialized")
