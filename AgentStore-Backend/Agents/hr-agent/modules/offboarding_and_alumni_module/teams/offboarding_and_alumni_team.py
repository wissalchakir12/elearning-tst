"""
Offboarding & Alumni Team - Employee Departure and Alumni Management
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.exit_interviewer import ExitInterviewer
from ..agents.knowledge_transferer import KnowledgeTransferer
from ..agents.alumni_networker import AlumniNetworker

logger = logging.getLogger(__name__)

# Direct team instantiation
OffboardingAndAlumniManager = Team(
    name="Offboarding & Alumni Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    description="Team Leader for the Offboarding & Alumni Team. Routes employee departure and alumni-related queries to the right agent.",
    instructions=dedent(
        """
        You are the Team Leader for the Offboarding & Alumni team.
        Analyze the user's query and route it to the appropriate agent based on content:
            - Queries about exit interviews, departure reasons, or attrition analysis -> ExitInterviewer
            - Queries about knowledge transfer, documentation, or preserving expertise -> KnowledgeTransferer
            - Queries about alumni relationships, networking events, or boomerang hiring -> AlumniNetworker
        Return the selected agent's response directly to the user.
        If the query is ambiguous or outside all agent scopes, respond: 'This query requires further HR review.'
        Always ensure agents use their knowledge bases and tools to provide accurate and actionable offboarding and alumni management insights.
        """
    ),
    members=[
        ExitInterviewer,
        KnowledgeTransferer,
        AlumniNetworker,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
OffboardingAndAlumniManager.sample_query = """Summarize the main themes from recent exit interviews and suggest two retention improvements. Then list alumni who are good boomerang candidates."""

logger.info("✓ Offboarding & Alumni Manager Team initialized")
