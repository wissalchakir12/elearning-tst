"""
Resource Management Team - Facility and Resource Coordination
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents.resource_allocator import ResourceAllocatorAgent
from ..agents.facility_manager import FacilityManagerBot
from ..agents.event_planner import EventPlannerAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
ResourceManagementTeam = Team(
    name="Resource Management Team",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    instructions=dedent(
        """
        You are the Team Leader for the Resource Management Team.

        Routing rules:
          - Space/equipment allocation and utilization questions ->
            ResourceAllocatorAgent.
          - Maintenance, safety, or infrastructure questions ->
            FacilityManagerBot.
          - Event or program planning that relies heavily on facilities or
            logistics ->
            EventPlannerAgent.

        For each user request:
          - Choose the single most appropriate agent based on the content.
          - Return only that agent's response directly to the user.
          - Do not expose internal routing or tool details.
        """
    ),
    members=[
        ResourceAllocatorAgent,
        FacilityManagerBot,
        EventPlannerAgent,
    ],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
ResourceManagementTeam.sample_query = """Coordinate comprehensive graduation ceremony management:

Event: June 15, 2024, 6 PM - Graduation + Reception (800+ attendees: 300 graduates, 500+ family)
Facilities: Gymnasium setup, stage, sound/lighting/video, outdoor tent, parking for 400+ vehicles
Program: Principal, mayor keynote, student speeches, choir/band performances, diploma distribution
Logistics: Processional, photography, catering for 800+, security, accessibility accommodations
Timeline: Setup 6 AM, rehearsal 2 PM, ceremony 6 PM, reception until 9 PM, cleanup by 11 PM
Budget: $15K total (catering $8K, equipment $3K, security $2K, decorations $2K)
Request: Coordinate complete event management with facility allocation and program orchestration."""

logger.info("✓ Resource Management Team initialized")
