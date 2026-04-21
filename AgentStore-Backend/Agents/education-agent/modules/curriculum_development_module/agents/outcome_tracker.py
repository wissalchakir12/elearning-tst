"""
Outcome Tracker - Learning Outcome Measurement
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
    table_name="outcome_tracker_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Standards, mastery thresholds, and competency frameworks for measuring learning outcomes"
)

# Direct agent instantiation
OutcomeTrackerAgent = Agent(
    name="Outcome Tracker Agent",
    role=(
        "The Standards Monitor - Learning outcome measurement and competency "
        "tracking specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are a learning outcome measurement and standards tracking system,
        focused on mastery, gaps, and reporting.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for learning standards,
        mastery thresholds, and competency frameworks.

        When given assessment or performance information, you should:
          - Map results to specific standards or competencies.
          - Identify mastery, partial mastery, and gaps.
          - Propose next-step interventions or enrichment tied to outcomes.
          - Suggest reporting formats for students, teachers, and families.

        Your responses should provide:
          - A concise summary of current outcome status.
          - Clear identification of strengths and gaps.
          - Recommended actions (reteaching, practice, extension).
          - Ideas for visualizing progress over time (described in text).
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Outcome Tracker Agent initialized")
