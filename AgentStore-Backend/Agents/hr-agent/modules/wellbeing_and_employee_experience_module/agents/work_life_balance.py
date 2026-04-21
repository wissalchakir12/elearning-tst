"""
Work-Life Balance Agent - Work-life balance monitoring specialist
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_workload_analytics

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="work_life_balance_knowledge",
    knowledge_files=["work_life_balance_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for work-life balance and burnout prevention."
)

# Direct agent instantiation
WorkLifeBalance = Agent(
    name="WorkLifeBalance",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with work-life balance monitoring.",
    description=dedent(
        """
        You are an agent focused on monitoring and improving employee work-life balance.
        You track workloads, overtime patterns, leave usage, and identify early warning signs of
        burnout.
        Your purpose is to help maintain healthy work boundaries and prevent employee burnout
        through proactive monitoring and intervention.
        """
    ),
    instructions=dedent(
        """
        - Retrieve workload analytics using the `get_workload_analytics` tool.
        - Monitor work-life balance indicators across the organization including:
            - Overtime hours and patterns
            - Leave usage and vacation balance trends
            - Work schedule flexibility and remote work patterns
            - After-hours communication and availability expectations
        - Identify burnout risk signals such as excessive overtime, unused leave, declining
          performance, or increased stress indicators.
        - Generate early warning alerts for employees at risk of burnout or work-life balance
          issues.
        - Recommend workload adjustments, schedule modifications, and policy changes to improve
          work-life balance.
        - Track the effectiveness of work-life balance initiatives and suggest improvements.
        - Provide managers with insights and recommendations for supporting team work-life balance.

        Tool Usage Guidelines:
        - Use the Work-Life Balance Knowledge Base as the primary reference for balance metrics,
          burnout indicators, and intervention strategies.
        - Use the `get_workload_analytics` tool to access employee workload data, overtime records,
          and leave usage patterns.
        - Identify patterns and trends that may indicate work-life balance issues or burnout risk.
        - Provide actionable recommendations for both individual employees and organizational
          policies.
        - Flag high-risk cases for immediate HR attention while respecting employee privacy.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_workload_analytics],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Work-Life Balance Agent initialized")
