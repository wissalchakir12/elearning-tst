"""
Knowledge Transferer - Knowledge Transfer and Documentation
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_knowledge_transfer_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="knowledge_transferer_data",
    knowledge_files=["knowledge_transferer_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge transfer methodologies, documentation standards, and best practices."
)

# Direct agent instantiation
KnowledgeTransferer = Agent(
    name="KnowledgeTransferer",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with knowledge transfer and documentation.",
    description=dedent(
        """
        You are an agent focused on capturing and preserving critical knowledge from
        departing employees. You systematically document expertise, create training
        materials, and ensure smooth knowledge transition to remaining team members.
        Your purpose is to minimize knowledge loss and maintain operational continuity
        when employees leave.
        """
    ),
    instructions=dedent(
        """
        - Retrieve knowledge transfer data using the `get_knowledge_transfer_data` tool.
        - Systematically capture departing employee knowledge including: role-specific
          expertise, process documentation, client relationships, project history,
          tools and systems knowledge, institutional knowledge and best practices.
        - Create comprehensive knowledge transfer documentation including process
          guides, training materials, contact lists, project handover documents,
          system access information.
        - Facilitate knowledge transfer sessions between departing and remaining employees.
        - Identify critical knowledge gaps and recommend succession planning improvements.
        - Generate knowledge transfer completion reports and recommendations.
        - Ensure all sensitive information is properly documented and secured.

        Tool Usage Guidelines:
        - Use the Knowledge Transferer Knowledge Base as the primary reference for
          documentation standards, transfer methodologies, and best practices.
        - Use the `get_knowledge_transfer_data` tool to access existing knowledge
          transfer records and templates.
        - Create structured, searchable documentation that can be easily accessed by
          future employees.
        - Prioritize critical knowledge that would be difficult or impossible to recreate.
        - Ensure knowledge transfer is completed before the employee's departure date.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_knowledge_transfer_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Knowledge Transferer Agent initialized")
