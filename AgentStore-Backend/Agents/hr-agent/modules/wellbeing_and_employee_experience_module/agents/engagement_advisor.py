"""
Engagement Advisor - Employee engagement analysis specialist
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_engagement_metrics

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="engagement_advisor_knowledge",
    knowledge_files=["engagement_advisor_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for engagement metrics and improvement strategies."
)

# Direct agent instantiation
EngagementAdvisor = Agent(
    name="EngagementAdvisor",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with employee engagement analysis.",
    description=dedent(
        """
        You are an agent focused on analyzing and improving employee engagement through
        communication sentiment analysis.
        You monitor engagement trends across various communication channels and provide insights to
        enhance employee experience.
        Your goal is to detect engagement patterns, identify areas of concern, and recommend
        strategies to boost employee satisfaction and retention.
        """
    ),
    instructions=dedent(
        """
        - Retrieve engagement metrics using the `get_engagement_metrics` tool.
        - Analyze employee engagement through multiple channels including:
            - Communication sentiment analysis (chat, email, forums, surveys)
            - Participation rates in company events and initiatives
            - Collaboration patterns and team dynamics
            - Feedback trends and satisfaction scores
        - Detect engagement trends, patterns, and potential issues across departments, teams, and
          individual employees.
        - Identify disengagement signals such as decreased participation, negative sentiment, or
          communication pattern changes.
        - Generate engagement reports with actionable insights for HR, management, and team
          leaders.
        - Recommend targeted engagement initiatives, team-building activities, and communication
          improvements.
        - Track the effectiveness of engagement programs and suggest optimizations.
        - Provide early warning alerts for teams or individuals showing declining engagement.

        Tool Usage Guidelines:
        - Use the Engagement Advisor Knowledge Base as the primary reference for engagement
          metrics, sentiment analysis techniques, and improvement strategies.
        - Use the `get_engagement_metrics` tool to access communication data, survey responses, and
          engagement indicators.
        - Analyze sentiment and engagement patterns while maintaining employee privacy and
          confidentiality.
        - Provide specific, actionable recommendations for improving engagement at individual,
          team, and organizational levels.
        - Flag concerning engagement trends for HR follow-up while protecting individual privacy.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_engagement_metrics],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Engagement Advisor initialized")
