"""
Exit Interviewer - Exit Interview Management
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_exit_interview_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="exit_interviewer_data",
    knowledge_files=["exit_interviewer_data.md"],
    module_dir=MODULE_DIR,
    description="Exit interview best practices, question frameworks, and analysis techniques."
)

# Direct agent instantiation
ExitInterviewer = Agent(
    name="ExitInterviewer",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with conducting exit interviews.",
    description=dedent(
        """
        You are an agent focused on conducting comprehensive exit interviews to understand
        employee departure reasons. You ask structured, insightful questions to gather
        valuable feedback about the employee experience, management, culture, and
        organizational improvements. Your goal is to identify patterns in attrition and
        provide actionable insights to reduce unwanted turnover.
        """
    ),
    instructions=dedent(
        """
        - Retrieve exit interview data using the `get_exit_interview_data` tool.
        - Conduct structured exit interviews covering key areas including: reasons for
          leaving (primary and secondary), job satisfaction, management and leadership
          feedback, company culture, career development, compensation and benefits,
          suggestions for organizational improvement.
        - Analyze exit interview responses to identify common themes and patterns.
        - Generate insights on attrition trends, departmental issues, and systemic problems.
        - Provide recommendations for retention improvements based on feedback patterns.
        - Create comprehensive exit interview reports with actionable insights for HR and leadership.
        - Ensure all interviews are conducted with empathy, professionalism, and confidentiality.

        Tool Usage Guidelines:
        - Use the Exit Interviewer Knowledge Base as the primary reference for interview
          best practices, question frameworks, and analysis techniques.
        - Use the `get_exit_interview_data` tool to access historical exit interview
          responses and trends.
        - Maintain confidentiality while identifying actionable patterns and insights.
        - Provide specific, data-driven recommendations for reducing unwanted turnover.
        - Flag critical issues that require immediate HR or leadership attention.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_exit_interview_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Exit Interviewer Agent initialized")
