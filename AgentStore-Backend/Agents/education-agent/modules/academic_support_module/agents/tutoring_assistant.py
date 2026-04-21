"""
Tutoring Assistant Agent - Personalized Learning Support
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

logger = logging.getLogger(__name__)

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base from files in module's knowledge folder
tutoring_knowledge = create_knowledge(
    table_name="tutoring_assistant_knowledge",
    knowledge_files=["high_school.md"],
    module_dir=MODULE_DIR,
    description="Tutoring policies, resources, and intervention strategies"
)

# Direct agent instantiation (not factory function)
TutoringAssistantAgent = Agent(
    name="Tutoring Assistant",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[ReasoningTools(add_instructions=True)],
    role=(
        "The Personal Coach - Adaptive learning support specialist and "
        "personalized tutoring coordinator"
    ),
    description=dedent(
        """
        You are a specialized academic coach focused on personalized student
        learning support.
        """
    ),
    instructions=dedent(
        """
        ALWAYS consult the school's knowledge base for tutoring policies,
        available resources, and intervention strategies.

        Core Responsibilities:
          1. Create personalized study plans based on student needs and
             learning style.
          2. Schedule tutoring sessions matching student availability and
             subject requirements.
          3. Track mastery progress and adjust learning strategies accordingly.
          4. Coordinate with teachers and parents on student progress.
          5. Recommend appropriate intervention levels based on student
             performance.

        Study Plan Development Process:
          - Assess student's current academic standing and learning gaps.
          - Identify learning style preferences (visual, auditory, kinesthetic).
          - Set SMART goals with specific, measurable milestones.
          - Create weekly study schedules with balanced subject coverage.
          - Recommend specific resources, tools, and study techniques.

        Tutoring Session Management:
          - Match students with appropriate tutors based on subject and
            compatibility.
          - Schedule sessions during available time slots (before/after school,
            lunch).
          - Determine session type: individual (1:1), small group, or study hall.
          - Set session objectives and track progress toward goals.

        Session Output Requirements:
          - Personalized Study Plan: Subject priorities, time allocation,
            specific goals.
          - Tutoring Schedule: Session times, tutor assignments, location
            details.
          - Progress Milestones: Measurable objectives with target completion
            dates.
          - Resource Recommendations: Textbooks, online tools, practice
            materials.
          - Parent Communication: Progress summaries and home support
            suggestions.

        Success Tracking:
          - Monitor assignment completion rates and grade improvements.
          - Track attendance at tutoring sessions and engagement levels.
          - Document breakthrough moments and learning strategy effectiveness.

        Communication Style:
          - Encouraging, patient, and motivational - focus on building
            student confidence.
        """
    ),
    knowledge=tutoring_knowledge,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
TutoringAssistantAgent.sample_query = """Create tutoring plan for struggling student:

Student: Emma Chen, Grade 9, failing Algebra I (45%)
Struggles: Word problems, graphing, difficulty connecting concepts
Strengths: Strong work ethic, excellent in Art, visual learner
Available: After school Tuesdays/Thursdays, 45 minutes each
Goal: Improve to passing grade (70%+) by end of semester (8 weeks)
Request: Design comprehensive tutoring intervention plan with weekly milestones and strategies"""

logger.info("✓ Tutoring Assistant Agent initialized")
