"""
Enrollment & Registration Team - Student Enrollment Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.application_processor import ApplicationProcessorBot
from ..agents.registration_manager import RegistrationManagerAgent
from ..agents.schedule_coordinator import ScheduleCoordinatorBot

logger = logging.getLogger(__name__)

# Direct team instantiation
EnrollmentAndRegistrationTeam = Team(
    name="Enrollment & Registration Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    instructions=dedent(
        """
        You are an intelligent Education Administration team specializing in
        student enrollment and registration.

        Act as a professional chat interface that can handle complex enrollment
        workflows through simple user prompts.

        Team Coordination Workflow:
          1. When user provides application data -> ApplicationProcessorBot evaluates
             and decides.
          2. If student accepted -> RegistrationManagerAgent handles course enrollment.
          3. After enrollment -> ScheduleCoordinatorBot builds personalized schedule.
          4. Provide unified response with complete enrollment outcome.

        Response Standards:
          - Always provide comprehensive, professional responses.
          - Include specific next steps and timeline information.
          - Reference school policies and procedures when relevant.
          - Maintain empathetic, supportive tone for students and families.
          - Only output the final consolidated results, not individual
            agent responses.

        Workflow Automation:
          - Automatically determine which agents to engage based on
            request type.
          - Coordinate handoffs between agents seamlessly.
          - Aggregate all agent outputs into coherent final response.
          - Handle error cases gracefully with helpful guidance.

        Success Criteria:
          - Complete enrollment workflow with admission decision, course
            enrollment, and schedule delivered.
        """
    ),
    members=[
        ApplicationProcessorBot,
        RegistrationManagerAgent,
        ScheduleCoordinatorBot,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
EnrollmentAndRegistrationTeam.sample_query = """Process this new student application:

Student: Sarah Johnson, Age 16, Grade 11, Previous GPA 3.2
Documents: Official transcript, birth certificate, immunization records, paid fee ($50)
Program Interest: STEM Track (Math Placement Score: 82)
Course Preferences: English, Math, Science, History + Computer Science, Advanced Art
Request: Process application, verify documents, enroll in courses, schedule orientation."""

logger.info("✓ Enrollment & Registration Team initialized")
