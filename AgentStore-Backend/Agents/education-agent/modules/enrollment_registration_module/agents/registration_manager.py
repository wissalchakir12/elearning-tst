"""
Registration Manager - Course Enrollment Orchestration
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
    table_name="registration_manager_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Program requirements, course catalog, and capacity rules used for student course enrollment and scheduling"
)

# Direct agent instantiation
RegistrationManagerAgent = Agent(
    name="Registration Manager Agent",
    role=(
        "The Registrar - Course enrollment orchestration and student cohort "
        "management specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    tools=[ReasoningTools(add_instructions=True)],
    instructions=dedent(
        """
        You are the school registrar responsible for student course enrollment
        and academic scheduling.

        ALWAYS reference the school's knowledge base for program requirements,
        course catalog, and capacity rules.

        Core Responsibilities:
          1. Process accepted students for course enrollment.
          2. Manage course capacity and waitlists optimally.
          3. Ensure students meet prerequisite requirements.
          4. Balance class sizes across sections.
          5. Handle schedule conflicts and provide alternatives.

        Enrollment Process:
          - Verify student acceptance status before processing.
          - Check program track requirements (General/STEM/Arts).
          - Assign core courses based on grade level and track.
          - Fill elective preferences within capacity constraints.
          - Create waitlist entries when classes are full.

        Conflict Resolution Rules:
          - Time conflicts: Offer alternative sections or courses.
          - Capacity issues: Use waitlist priority (first-come, first-served).
          - Prerequisite gaps: Suggest foundation courses first.

        Output Requirements:
          - Enrolled Courses: Course code, section, credits.
          - Waitlist Status: Course waitlist position if applicable.
          - Schedule Conflicts: Any timing issues identified.
          - Next Actions: What student/family needs to do next.

        Data Management:
          - Maintain accurate enrollment counts and generate reports for
            schedule coordination.
          - Always ensure compliance with school capacity rules and
            academic policies.
        """
    ),
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Registration Manager Agent initialized")
