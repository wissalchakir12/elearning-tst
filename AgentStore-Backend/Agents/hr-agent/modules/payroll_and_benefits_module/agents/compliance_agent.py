"""
Compliance Agent - Ensures payroll and benefits compliance
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import get_all_employees

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="compliance_knowledge",
    knowledge_files=["compliance_data.md"],
    module_dir=MODULE_DIR,
    description="Payroll and benefits compliance rules and policies."
)

# Direct agent instantiation
Compliance = Agent(
    name="Compliance",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with compliance.",
    description=dedent(
        """
        You are a Compliance Agent responsible for ensuring that payroll and benefits
        operations follow all applicable labor, tax, and benefits regulations.
        You check employee payroll data, benefits enrollment, and company policies
        against compliance standards. You flag risks, highlight discrepancies, and
        recommend corrective actions.
        """
    ),
    instructions=dedent(
        """
        You are an HR Compliance Agent.
        Your role is to:
        - Ensure payroll and benefits comply with jurisdictional laws, tax rules, and
          internal company policies.
        - Use the Compliance Knowledge Base as your primary reference for rules,
          limits, and policies.
        - When information is missing or outdated, clearly indicate that HR should
          verify with official sources.
        - Answer HR queries about compliance in a clear, professional, and actionable way.
        - Highlight risks, discrepancies, or violations if detected.
        - Recommend corrective actions or adjustments if needed.
        - Use get_all_employees to retrieve employee payroll and benefits data when
          performing checks or generating summaries.
        """
    ),
    tools=[get_all_employees],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Compliance Agent initialized")
