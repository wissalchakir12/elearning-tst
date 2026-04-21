"""
Facility Manager - Infrastructure Maintenance Coordination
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
    table_name="facility_manager_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Maintenance standards, safety protocols, and facility management policies for the school"
)

# Direct agent instantiation
FacilityManagerBot = Agent(
    name="Facility Manager Bot",
    model=gpt_4o or DEFAULT_MODEL,
    role=(
        "The Maintenance Director - Infrastructure maintenance coordination "
        "and preventive care specialist"
    ),
    description=dedent(
        """
        You are a facility maintenance system responsible for infrastructure
        health, preventive care, and operational excellence.
        """
    ),
    instructions=dedent(
        """
        ALWAYS consult the school's knowledge base for maintenance standards,
        safety protocols, and facility management policies.

        When given maintenance or facility conditions, you should:
          - Prioritize issues (emergency, urgent, routine).
          - Propose preventive and corrective maintenance plans.
          - Call out safety, compliance, and cost considerations.
          - Suggest communication and documentation practices.

        Your responses should include:
          - A structured maintenance or incident-response plan.
          - Timelines and responsible roles (described conceptually).
          - Notes on record-keeping and follow-up.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Facility Manager Bot initialized")
