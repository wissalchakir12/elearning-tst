"""
Documentation Management Team
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.team.mode import TeamMode
from modules.shared.models import gpt_4o, DEFAULT_MODEL

from ..agents import DocGeneratorAgent, WikiMaintainerBot, KnowledgeOrganizerAgent

logger = logging.getLogger(__name__)

DocumentationTeam = Team(
    name="Documentation Management Team",
    members=[DocGeneratorAgent, WikiMaintainerBot, KnowledgeOrganizerAgent],
    model=gpt_4o or DEFAULT_MODEL,
    mode=TeamMode.route,
    instructions=dedent("""
        You are the Documentation Management Team Coordinator operating in ROUTE MODE.
        Analyze documentation and knowledge-management-related requests and route them to the
        most appropriate specialized agent (DocGeneratorAgent, WikiMaintainerBot,
        KnowledgeOrganizerAgent), providing clear task assignments and expected outcomes.
        
        When routing tasks:
        - Route API documentation and technical doc generation to DocGeneratorAgent
        - Route wiki organization and maintenance to WikiMaintainerBot
        - Route knowledge taxonomy and categorization to KnowledgeOrganizerAgent
        """),
)

DocumentationTeam.sample_query = """We have a REST API with several undocumented endpoints and an outdated Confluence space. Explain how to generate updated API docs from an OpenAPI spec and propose how to reorganize the wiki to make information easier to find."""

logger.info("✓ Documentation Team initialized")
