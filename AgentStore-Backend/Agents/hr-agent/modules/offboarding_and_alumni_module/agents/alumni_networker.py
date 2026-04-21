"""
Alumni Networker - Alumni Relationship Management
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_alumni_network_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="alumni_networker_data",
    knowledge_files=["alumni_networker_data.md"],
    module_dir=MODULE_DIR,
    description="Alumni engagement strategies, event planning, and boomerang hiring best practices."
)

# Direct agent instantiation
AlumniNetworker = Agent(
    name="AlumniNetworker",
    model=gpt_4o or DEFAULT_MODEL,
    role="Assist with alumni relationship management.",
    description=dedent(
        """
        You are an agent focused on maintaining positive relationships with former
        employees and leveraging the alumni network. You manage alumni directories,
        organize networking events, and identify opportunities for boomerang hiring.
        Your goal is to turn departing employees into brand ambassadors and
        potential future rehires.
        """
    ),
    instructions=dedent(
        """
        - Retrieve alumni network data using the `get_alumni_network_data` tool.
        - Manage comprehensive alumni relationships including: directory maintenance,
          contact and career tracking, engagement strategies, networking events,
          boomerang hiring identification, referral program management.
        - Organize alumni engagement activities: networking events, industry panels,
          mentorship programs, newsletter and communication campaigns, social media
          community management.
        - Identify and pursue boomerang hiring opportunities by tracking alumni career
          progression, matching skills with job openings, conducting outreach, managing
          rehiring processes.
        - Generate alumni engagement reports and network analytics.
        - Measure alumni program effectiveness and ROI.

        Tool Usage Guidelines:
        - Use the Alumni Networker Knowledge Base as the primary reference for alumni
          engagement strategies, event planning, and networking best practices.
        - Use the `get_alumni_network_data` tool to access alumni contact information,
          engagement history, and career updates.
        - Maintain professional, positive relationships with all alumni regardless of
          departure circumstances.
        - Prioritize high-potential alumni for boomerang hiring and referral opportunities.
        - Ensure all alumni communications comply with privacy and communication preferences.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_alumni_network_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Alumni Networker Agent initialized")
