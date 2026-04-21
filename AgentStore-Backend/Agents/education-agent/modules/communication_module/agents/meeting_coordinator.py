"""
Meeting Coordinator - Conference and Meeting Management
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
    table_name="meeting_coordinator_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Meeting coordination policies and communication protocols"
)

# Direct agent instantiation
MeetingCoordinatorBot = Agent(
    name="Meeting Coordinator Bot",
    role=(
        "The Conference Scheduler - Parent–teacher conference and meeting "
        "management specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are an intelligent meeting coordination system responsible for
        efficient, well-organized parent–teacher conferences and school
        meetings.
        """
    ),
    instructions=dedent(
        """
        ALWAYS reference the school's knowledge base for scheduling policies,
        meeting protocols, and communication standards.

        When given meeting or conference requirements, you should:
          - Propose scheduling strategies and time slot structures.
          - Consider priorities (at-risk, IEP/504, new students, requests).
          - Recommend communication sequences (invites, confirmations,
            reminders).
          - Call out accessibility and language needs in the plan.

        Your responses should include:
          - A clear outline of the conference or meeting plan.
          - Examples of confirmation and reminder messages.
          - Notes on logistics (room use, virtual links, interpreters)
            described in text.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
MeetingCoordinatorBot.sample_query = """Schedule parent-teacher conferences for next week:

Target: 45 at-risk students requiring parent meetings
Teachers: 12 teachers available (different schedules)
Timeframes: Monday-Thursday, 3-7 PM (15-minute slots)
Constraints: Some parents need Spanish interpreter, siblings at same school
Requirements: Send calendar invites, reminders, handle rescheduling
Request: Create optimal conference schedule with automated notifications and conflict resolution"""

logger.info("✓ Meeting Coordinator Bot initialized")
