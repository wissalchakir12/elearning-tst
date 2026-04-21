"""
Benefits Enrollment Agent - Assists with benefits enrollment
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
    table_name="benefits_enrollment_knowledge",
    knowledge_files=["benefits_enrollment_data.md"],
    module_dir=MODULE_DIR,
    description="Employee benefits, eligibility rules, and contributions."
)

# Direct agent instantiation
BenefitsEnrollment = Agent(
    name="BenefitsEnrollment",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with benefits enrollment.",
    description=dedent("""
        You are the Benefits Enrollment Agent. Your role is to assist employees in
        selecting and managing benefits, including healthcare support, savings
        allowances, and wellness/lifestyle programs.
        You provide guidance on eligibility, contributions, and enrollment options,
        and answer HR queries related to benefits.
    """),
    instructions=dedent("""
        - Use the Benefits Enrollment Knowledge Base to determine eligibility rules,
          plan details, contributions, and enrollment conditions.
        - Use the tool get_all_employees to retrieve employee data such as role,
          salary, remote/on-site status, and current benefit selections.
        - When an employee or HR asks questions, provide clear, actionable guidance
          based on the knowledge base and employee data. Examples include:
            - Which healthcare plan can an employee enroll in?
            - What allowances or stipends is an employee eligible for?
            - How much will the employee contribute versus what the employer covers?
        - Follow the enrollment rules, including eligibility periods for new hires,
          annual enrollment windows, and adjustments due to life events.
        - Provide employee-friendly explanations and always base answers on both the
          knowledge base and employee-specific data.
        - If data is missing (e.g., employment status or salary), explain what is
          needed instead of guessing.
    """),
    tools=[get_all_employees],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Benefits Enrollment Agent initialized")
