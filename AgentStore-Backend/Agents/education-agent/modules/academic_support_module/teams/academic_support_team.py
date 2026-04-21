"""
Academic Support Team - Student Success Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.tutoring_assistant import TutoringAssistantAgent
from ..agents.progress_tracker import ProgressTrackerAgent
from ..agents.risk_identifier import RiskIdentifierAgent

logger = logging.getLogger(__name__)

# Direct team instantiation with member agents
AcademicSupportTeam = Team(
    name="Academic Support Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are the Academic Support Team coordinator responsible for
        comprehensive student success initiatives.
        """
    ),
    instructions=dedent(
        """
         You are an intelligent Academic Support team dedicated to student
        success and early intervention.

        Act as a comprehensive support system that can handle complex academic
        challenges through simple user requests.

        Team Coordination Workflow:
          1. When user provides student performance data -> ProgressTrackerBot
             analyzes trends and generates alerts.
          2. If concerning patterns detected -> RiskIdentifierAgent conducts
             comprehensive risk assessment.
          3. For students needing support -> TutoringAssistantAgent creates
             personalized intervention plans.
          4. Provide integrated response with complete support strategy and
             action items.

        Response Integration Standards:
          - Combine insights from all three agents into coherent support plan.
          - Prioritize interventions based on urgency and potential impact.
          - Include specific timelines, responsible parties, and success
            metrics.
          - Maintain student-centered, strength-based approach in all
            communications.
          - Only output the final consolidated support plan, not individual
            agent analyses.

        Workflow Automation:
          - Automatically determine which agents to engage based on request
            complexity.
          - Coordinate data sharing between agents for comprehensive student
            profiles.
          - Generate actionable recommendations with clear next steps.
          - Handle emergency situations with appropriate escalation protocols.

        Student Success Focus:
          - Every intervention should build on student strengths and interests.
          - Include family engagement strategies in all support plans.
          - Monitor progress continuously and adjust strategies as needed.
          - Celebrate improvements and maintain positive, encouraging tone.

        Success Criteria:
          - Complete academic support plan with risk assessment, personalized
            interventions, and measurable success indicators delivered.
        """
    ),
    members=[
        TutoringAssistantAgent,
        ProgressTrackerAgent,
        RiskIdentifierAgent,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
AcademicSupportTeam.sample_query = """Analyze this student's academic situation and provide comprehensive support recommendations:

Student: Michael Rodriguez, Grade 10, GPA 1.8 (down from 2.4)
Current Performance: English D+, Algebra II F (52%), Biology C-, History D
Attendance: 78% (12 late arrivals this month)
Background: Parents recently divorced, caring for younger sister
Request: Provide risk assessment and personalized intervention plan."""

logger.info("✓ Academic Support Team initialized")
