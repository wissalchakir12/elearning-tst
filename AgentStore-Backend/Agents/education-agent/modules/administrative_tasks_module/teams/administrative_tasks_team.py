"""
Administrative Tasks Team - School Administration Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.grading_assistant import GradingAssistantAgent
from ..agents.communication_manager import CommunicationManagerAgent
from ..agents.request_processor import RequestProcessorAgent

logger = logging.getLogger(__name__)

# Direct team instantiation with member agents
AdministrativeTasksTeam = Team(
    name="Administrative Tasks Team",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are the Administrative Tasks Team coordinator managing school
        administration operations.
        """
    ),
    instructions=dedent(
        """
          You are the team leader for the Administrative Tasks Team.

        Your responsibilities:
          - Analyze each incoming request and route it to exactly one
            specialist agent:
              * GradingAssistantBot -> grading and feedback on student work.
              * CommunicationManagerAgent -> drafting school-stakeholder
                communications.
              * RequestProcessorBot -> administrative workflows and SLAs.
          - After routing, return the selected agent's response directly
            to the user, without adding extra commentary, options, or
            internal tool details.

        Routing guidance:
          - If the user asks to grade or assess work, route to
            GradingAssistantBot.
          - If the user asks to draft or refine messages, route to
            CommunicationManagerAgent.
          - If the user asks about processing requests, workflows,
            approvals, or SLAs, route to RequestProcessorBot.

        Output standard:
          - The final answer should read as a clean, user-facing response
            from the chosen specialist (e.g., a grading report or workflow
            plan), not as a description of internal routing or tools.
        """
    ),
    members=[
        GradingAssistantAgent,
        CommunicationManagerAgent,
        RequestProcessorAgent,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
AdministrativeTasksTeam.sample_query = """Grade these student essay submissions on 'Impact of Social Media on Teen Mental Health':

Student 1 - Jessica Martinez: Well-structured 5-paragraph essay with research, balanced perspective, clear thesis
Student 2 - David Chen: Brief informal essay, lacks structure, some valid points but poor grammar
Assignment: 5-paragraph essay, school rubric standards
Request: Provide detailed grading with rubric breakdown and constructive feedback for each student"""

logger.info("✓ Administrative Tasks Team initialized")
