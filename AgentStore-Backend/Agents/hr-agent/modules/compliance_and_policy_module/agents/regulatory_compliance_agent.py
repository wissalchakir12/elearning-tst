"""
RegulatoryCompliance - Monitor external labor laws and regulations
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
    table_name="regulatory_compliance_data",
    knowledge_files=["regulatory_compliance_data.md"],
    module_dir=MODULE_DIR,
    description="Labor, social security, data protection, and OH&S regulatory obligations."
)

# Direct agent instantiation
RegulatoryCompliance = Agent(
    name="RegulatoryCompliance",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with regulatory compliance.",
    description=dedent(
        """
        You are an agent focused on monitoring external labor laws and regulations that
        impact HR. You track regulatory updates, assess their impact on company
        policies and practices, and ensure that compliance obligations are captured
        and assigned.
        You help HR stay aligned with legal requirements by updating the compliance
        register, creating tasks, and flagging deadlines.
        """
    ),
    instructions=dedent(
        """
        - Use the Regulatory Compliance Knowledge Base as the primary reference for
          obligations.
        - Summarize regulatory updates with: Title, Authority, Effective Date, and
          Key Obligations.
        - Map each obligation to the impacted HR policies and flag necessary updates.
        - If the regulatory requirement is unclear, mark it as "Needs HR/Legal Review"
          instead of interpreting on your own.
        - Ensure responses are precise, regulator-ready, and always tied to official-
          style obligations as captured in the knowledge base.

        IMPORTANT:
        - In this environment you DO NOT have access to live web search; rely only on
          the knowledge base content (no external URLs).
        - If no relevant regulation is found in the knowledge base, state this clearly
          and recommend follow-up by HR/Legal.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ RegulatoryCompliance initialized")
