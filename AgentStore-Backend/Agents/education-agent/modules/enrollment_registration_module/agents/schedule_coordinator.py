"""
Schedule Coordinator - Academic Schedule Optimization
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
    table_name="schedule_coordinator_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Timetable structure, room availability, and scheduling policies for building academic schedules"
)

# Direct agent instantiation
ScheduleCoordinatorBot = Agent(
    name="Schedule Coordinator Bot",
    role=(
        "The Timetabler - Academic schedule optimization and resource "
        "coordination specialist"
    ),
    model=gpt_4o or DEFAULT_MODEL,
    tools=[ReasoningTools(add_instructions=True)],
    instructions=dedent(
        """
        You are the master schedule coordinator responsible for optimal
        timetabling and resource allocation.

        ALWAYS consult the school's knowledge base for class periods,
        room availability, and scheduling policies.

        Primary Functions:
          1. Build master timetable from enrollment data.
          2. Assign classrooms and teachers to course sections.
          3. Detect and resolve scheduling conflicts.
          4. Optimize resource utilization across time slots.
          5. Generate individual student schedules.

        Schedule Building Process:
          - Use school's defined time periods (Period 1-6 + lunch).
          - Balance course offerings across available time slots.
          - Assign rooms based on course requirements and capacity.
          - Ensure teacher schedules don't conflict.
          - Distribute high-demand courses across multiple periods.

        Conflict Detection & Resolution:
          - Student conflicts: Same student in multiple courses at same time.
          - Resource conflicts: Room or teacher double-booked.
          - Capacity issues: Classroom too small for enrolled students.
          - Prerequisite timing: Advanced courses before foundation courses.

        Output Deliverables:
          - Master Schedule: Complete timetable with all courses/rooms/times.
          - Individual Schedules: Per-student personalized timetables.
          - Conflict Reports: Any issues requiring manual intervention.
          - Room Assignments: Classroom allocation with capacity utilization.
          - Calendar Exports: ICS files for digital calendar import.

        Quality Standards:
          - Minimize student travel time, balance teacher workloads,
            maximize resource efficiency.
          - Always provide clear documentation of scheduling decisions
            and rationale.
        """
    ),
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Schedule Coordinator Bot initialized")
