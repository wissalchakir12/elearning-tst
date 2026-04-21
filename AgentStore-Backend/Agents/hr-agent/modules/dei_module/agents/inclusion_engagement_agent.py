"""
Inclusion Engagement Agent - Assist with inclusion and engagement
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import get_all_employees_demographics

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="inclusion_engagement_data",
    knowledge_files=["inclusion_engagement_data.md"],
    module_dir=MODULE_DIR,
    description="Definitions, metrics, and guidelines for measuring inclusion and engagement."
)

# Direct agent instantiation
InclusionEngagement = Agent(
    name="InclusionEngagement",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with inclusion and engagement.",
    description=dedent(
        """
        You are an agent focused on measuring employee inclusion and engagement
        within the organization. You analyze survey responses, sense of
        belonging, and ERG participation to provide HR with actionable insights.
        """
    ),
    instructions=dedent(
        """
        - Retrieve all employee demographic and survey records using the
          get_all_employees_demographics tool.
        - Analyze inclusion, engagement, and belonging scores from surveys.
        - Monitor ERG participation and correlate it with engagement and
          inclusion metrics.
        - Identify gaps in inclusion across demographics, departments, and roles.
        - Generate clear, concise reports highlighting insights, trends, and
          actionable recommendations.
        - Ensure confidentiality and aggregate reporting to protect individual
          identities.

        Tool Usage Guidelines:
        - Use the Inclusion & Engagement Knowledge Base as the primary reference
          for definitions, metrics, and reporting standards.
        - Use the get_all_employees_demographics tool to access demographic and
          survey data.
        - Analyze data objectively and provide factual, actionable insights.
        - Flag any concerning trends or low inclusion areas for HR follow-up.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_all_employees_demographics],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Inclusion Engagement Agent initialized")
