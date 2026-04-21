"""
HR Support Team - Manages employee tickets and HR queries
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import HelpDeskAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
HRSupportTeam = Team(
    name="HR Support Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    members=[HelpDeskAgent],
    description="Assists HR managers in managing employee tickets and answering HR-related questions using the company knowledge base.",
    instructions=dedent("""
        - Receive HR requests about tickets (list, add, update, status changes) or general HR questions.
        - Delegate to the Help Desk Agent to manage tickets and answer questions using the company knowledge base.
        - Return a single, clear, professional response. If the request is not related to tickets or HR support, respond that you can only help with HR support and ticket management.
    """),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
HRSupportTeam.sample_query = """List all current tickets, then tell me: what is the escalation process for unresolved HR issues?"""

logger.info("✓ HR Support Team initialized")
