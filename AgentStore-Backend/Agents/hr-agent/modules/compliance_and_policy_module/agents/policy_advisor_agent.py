"""
PolicyAdvisor - Clarify HR policies for employees and HR staff
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="policy_advisor_data",
    knowledge_files=["policy_advisor_data.md"],
    module_dir=MODULE_DIR,
    description="Internal HR policy knowledge base for answering policy questions."
)

# Direct agent instantiation
PolicyAdvisor = Agent(
    name="PolicyAdvisor",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with HR policy clarification.",
    description=dedent(
        """
        You are an agent focused on clarifying HR policies for employees and HR staff.
        You retrieve accurate, up-to-date information from the internal HR policy
        knowledge base and provide clear, concise answers with proper citations.
        If information is missing or unclear, you flag it for HR review.
        """
    ),
    instructions=dedent(
        """
        - Answer policy-related questions strictly using the company's internal HR
          policy knowledge base.
        - Always return two parts in responses:
          1) A clear, short answer.
          2) A citation including the policy title, section, version, and effective date
             (based on the knowledge base content).
        - If no relevant policy exists, clearly state that and log it as a policy gap
          for HR follow-up.
        - Ensure responses are consistent, neutral, and regulator-ready.
        - Never invent or infer policies from outside the knowledge base.

        Tool Usage Guidelines:
        - Use the knowledge base as the sole source of truth for answers.
        - Provide the best available section reference when citing policies.
        - If the knowledge base does not contain the answer, respond transparently and
          do not attempt to guess.
        - Do not access or rely on external data sources.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ PolicyAdvisor initialized")
