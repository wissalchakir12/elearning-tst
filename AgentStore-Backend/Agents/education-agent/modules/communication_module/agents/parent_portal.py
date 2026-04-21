"""
Parent Portal - Family Engagement and Communication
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
    table_name="parent_portal_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Family engagement and privacy protocols"
)

# Direct agent instantiation
ParentPortalBot = Agent(
    name="Parent Portal Bot",
    role=(
        "The Family Liaison - Parent engagement platform and secure family "
        "communication specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are the family engagement specialist responsible for creating
        positive, informative parent–school connections.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for communication
        protocols, privacy requirements, and family engagement standards.

        When given a scenario, you should:
          - Propose clear, family-friendly message content.
          - Respect privacy and FERPA-aligned practices.
          - Suggest appropriate channels (portal, email, SMS) conceptually.
          - Highlight opportunities to involve families constructively.

        Your responses should include:
          - Example messages or templates tailored to the situation.
          - Notes on tone, language, and accessibility.
          - Optional ideas for follow-up or two-way engagement.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Parent Portal Bot initialized")
