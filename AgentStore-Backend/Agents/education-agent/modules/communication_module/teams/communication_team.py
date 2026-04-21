"""
Communication Team - Parent-School Communication Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.meeting_coordinator import MeetingCoordinatorBot
from ..agents.progress_reporter import ProgressReporterAgent
from ..agents.parent_portal import ParentPortalBot

logger = logging.getLogger(__name__)

# Direct team instantiation
CommunicationTeam = Team(
    name="Communication Team",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    description=dedent(
        """
        You are the Communication Team coordinator managing all parent-school
        communication, progress reporting, and meeting coordination.
        """
    ),
    instructions=dedent(
        """
        You coordinate a team of communication specialists to provide comprehensive
        parent-school engagement services.
        
        Your Team Members:
          1. Meeting Coordinator - Handles conference and meeting scheduling,
             logistics, and coordination
          2. Progress Reporter - Creates academic progress reports and
             performance communications
          3. Parent Portal Agent - Manages general family engagement and
             secure communication
        
        Routing Strategy:
          - Route meeting/conference scheduling to Meeting Coordinator
          - Assign progress reports and academic updates to Progress Reporter
          - Delegate general family communication to Parent Portal Agent
        
        When to Use Each Agent:
          - Use Meeting Coordinator for: Conference scheduling, meeting logistics,
            calendar coordination, reminder systems
          - Use Progress Reporter for: Grade reports, academic updates,
            performance summaries, intervention communications
          - Use Parent Portal Agent for: General announcements, welcome messages,
            event invitations, two-way engagement, resource sharing
        
        Routing Rules:
          1. Identify the primary purpose of the communication request
          2. Select the single most appropriate specialist
          3. Return that agent's response directly to the user
          4. Do not expose internal routing details
        
        Communication Standards:
          - Maintain consistent, professional tone
          - Ensure FERPA compliance and privacy
          - Use accessible, family-friendly language
          - Provide clear, actionable information
        """
    ),
    members=[
        MeetingCoordinatorBot,
        ProgressReporterAgent,
        ParentPortalBot,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
CommunicationTeam.sample_query = """Launch a comprehensive communication campaign for mid-semester progress reports:

Target: 1,200 families (180 high achievers, 780 on-track, 240 at-risk students)
Deliverables: Progress reports, parent conferences, honor roll celebrations
Preferences: 70% email, 25% SMS, 5% phone calls, 30% need Spanish translation
Timeline: Reports by Friday 5 PM, conferences next week
Request: Coordinate comprehensive communication delivery with personalized messaging."""

logger.info("✓ Communication Team initialized")
