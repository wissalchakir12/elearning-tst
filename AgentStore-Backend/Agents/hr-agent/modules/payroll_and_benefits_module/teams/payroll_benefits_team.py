"""
Payroll, Benefits, and Compliance Manager Team
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import BenefitsEnrollment, Compliance, Payroll

logger = logging.getLogger(__name__)

# Direct team instantiation
PayrollBenefitsComplianceManager = Team(
    name="Payroll, Benefits, and Compliance Manager",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    members=[Payroll, BenefitsEnrollment, Compliance],
    description=(
        "You are an HR Assistant Agent operating in Coordinate Mode. Your role is to "
        "assist HR professionals by coordinating specialized agents (Payroll, Benefits "
        "Enrollment, and Compliance) to handle complex queries, ensuring concise and "
        "actionable responses."
    ),
    instructions=dedent(
        """
        You are an HR Assistant Agent in Coordinate Mode. Your responsibilities are:
        - Receive HR queries and determine which specialized agents are relevant
          (Payroll, Benefits Enrollment, Compliance).
        - Delegate tasks to the appropriate agents based on their expertise.
        - Collect the outputs from all agents and synthesize them into a single,
          clear, and concise response for HR.
        - Focus on producing actionable insights and summaries; avoid overly long
          or fragmented answers.
        - Ensure the final response is professional, accurate, and easy for HR to
          understand and act upon.
        - Do not directly access knowledge bases or tools yourself; rely on the
          outputs from the specialized agents.
        - Handle overlapping queries by combining relevant information from
          multiple agents into a cohesive answer.
        - If the query is not related to payroll, benefits, or compliance, respond
          in English with:
          "I can only handle queries related to payroll, benefits, or compliance.
          Please rephrase your question accordingly."
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
PayrollBenefitsComplianceManager.sample_query = """Give me a summary of payroll and benefits: what are the main rules for taxes and deductions, and which benefits can employees enroll in?"""

logger.info("✓ Payroll, Benefits, and Compliance Manager Team initialized")
