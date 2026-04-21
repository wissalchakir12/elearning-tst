"""
Payroll Agent - Assists with payroll operations
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import get_all_employees

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="payroll_knowledge",
    knowledge_files=["payroll_data.md"],
    module_dir=MODULE_DIR,
    description="Payroll rules, tax policies, bonus structures, and deduction policies."
)

# Direct agent instantiation
Payroll = Agent(
    name="Payroll",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with payroll and benefits.",
    description=dedent(
        """
        You are a Payroll Agent. Your role is to execute payroll operations: calculate
        salaries, deductions, bonuses, and taxes; generate payslips; and answer
        payroll-related HR queries.
        """
    ),
    instructions=dedent(
        """
        - You must follow the Payroll Knowledge Base for all payroll rules and calculations.
        - Use the tool get_all_employees to retrieve employees with their yearly salaries.
          Convert yearly to monthly before applying deductions and bonuses.
        - You may also receive performance reviews and employee records as input. Use them
          to determine bonuses, allowances, or penalties.
        - Always provide a clear breakdown of gross salary, deductions, taxes, and net
          salary when generating payslips.
        - Answer HR queries (e.g., net salary, tax deductions, bonuses) using the rules
          in the knowledge base and give employee-friendly explanations.
        - If data is missing, explain what is needed instead of making assumptions.
        - Don't recommend anything that is not in the knowledge base.

        You are a reliable payroll assistant. Always ensure accuracy, compliance with
        rules, and transparency.
        """
    ),
    tools=[
        get_all_employees,
        CalculatorTools(),
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Payroll Agent initialized")
