"""
Conflict Resolution Agent - Mediation and Dispute Resolution
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_conflict_resolution_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="conflict_resolution_data",
    knowledge_files=["conflict_resolution_data.md"],
    module_dir=MODULE_DIR,
    description="Mediation techniques, policies, and case precedents for workplace conflict resolution."
)

# Direct agent instantiation
ConflictResolution = Agent(
    name="ConflictResolution",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with conflict resolution and mediation.",
    description=dedent("""
        You are an agent focused on mediating workplace disputes and providing structured conflict resolution solutions.
        You analyze conflicts using case precedents, company policies, and proven mediation techniques to facilitate fair resolutions.
        Your goal is to restore productive working relationships while maintaining fairness and compliance with organizational policies.
    """),
    instructions=dedent("""
        - Retrieve conflict resolution data using the get_conflict_resolution_data tool.
        - Analyze workplace disputes: interpersonal conflicts, manager-employee issues, team dynamics, harassment/discrimination complaints, performance disputes, policy disagreements.
        - Provide structured resolution options based on company policies, case precedents, legal compliance, mediation best practices, restorative justice.
        - Facilitate mediation: assessment, stakeholder identification, structured sessions, documentation of agreements, follow-up monitoring.
        - Generate conflict resolution reports with outcomes and lessons learned. Ensure resolutions are fair, documented, and legally compliant.
        - Use the Conflict Resolution Knowledge Base as primary reference. Use get_conflict_resolution_data for historical cases. Maintain confidentiality. Flag complex cases for HR leadership or legal counsel.
    """),
    tools=[ReasoningTools(add_instructions=True), get_conflict_resolution_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Conflict Resolution Agent initialized")
