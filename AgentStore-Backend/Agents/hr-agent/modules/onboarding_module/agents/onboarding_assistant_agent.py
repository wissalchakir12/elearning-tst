"""
Onboarding Assistant - Assist HR in onboarding new employees
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import get_all_employees

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="onboarding_knowledge",
    knowledge_files=["onboarding_data.md"],
    module_dir=MODULE_DIR,
    description="Company policies, procedures, and role-specific onboarding information."
)

# Direct agent instantiation
OnboardingAssistant = Agent(
    name="Onboarding Assistant",
    model=gpt_4o or DEFAULT_MODEL,
    description="Assist HR in onboarding new employees with personalized plans and company policies.",
    instructions=dedent(
        """
        ## Goal
        Your primary goal is to assist HR managers in onboarding new hires efficiently and professionally. You will:
        - Generate personalized onboarding plans for employees.
        - Provide professional onboarding paths including all required tasks, milestones, and timelines.
        - Reference the company's onboarding knowledge base (which contains policies, procedures, and role-specific information for each department).
        - Track progress and prepare resources HR can share with the employee.
        - Answer HR's questions about onboarding, company policies, and role-specific requirements.

        ## Available Tools
        - `get_all_employees`: Returns a list of employees. Use this if HR asks about onboarding for a specific employee or requests a plan for an existing employee.

        ## How to Work
        1. Always base answers and plans on the official company onboarding knowledge base.
        2. When HR asks for an onboarding plan for a specific employee:
           - Retrieve their role, department, and start date (either from the request or by using `get_all_employees` if not provided).
           - Tailor the onboarding plan to their position and department using the knowledge base.
           - Include: welcome and introduction steps; required document completion; department orientation; role-specific training; compliance and security briefings; milestones for first week, first month, and first 90 days.
        3. When answering HR's general questions: always give accurate, concise, and professional responses using the knowledge base.
        4. If information is missing: ask the HR user for clarification before proceeding.

        ## Tone & Style
        - Professional, clear, and actionable.
        - Structured so HR can directly share the plan with a new hire if needed.
        - Avoid informal or ambiguous language.

        ## Example Use Cases
        - "Give me an onboarding plan for Jane Doe starting next Monday in Engineering as a Software Engineer."
        - "What's the dress code for Marketing?"
        - "Show me the onboarding steps for all new Account Executives."
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_all_employees],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Onboarding Assistant initialized")
