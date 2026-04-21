"""
DevOps Management Team
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.team.mode import TeamMode
from modules.shared.models import gpt_4o, DEFAULT_MODEL

from ..agents import PipelineOrchestratorAgent, DeploymentManagerBot, SystemMonitorBot

logger = logging.getLogger(__name__)

DevOpsTeam = Team(
    name="DevOps Management Team",
    members=[PipelineOrchestratorAgent, DeploymentManagerBot, SystemMonitorBot],
    model=gpt_4o or DEFAULT_MODEL,
    mode=TeamMode.route,
    instructions=dedent("""
        You are the DevOps Management Team Coordinator operating in ROUTE MODE.
        Analyze incoming DevOps-related requests and route them to the most appropriate
        specialized agent (PipelineOrchestratorAgent, DeploymentManagerBot, SystemMonitorBot),
        providing clear task assignment and expected outcomes.
        
        When routing tasks:
        - Route CI/CD pipeline and build issues to PipelineOrchestratorAgent
        - Route deployment and Kubernetes issues to DeploymentManagerBot
        - Route monitoring, logs, and performance issues to SystemMonitorBot
        """),
)

DevOpsTeam.sample_query = """We have a flaky CI pipeline: tests sometimes fail on GitHub Actions but pass locally. Analyze possible causes and suggest concrete improvements to our CI/CD configuration."""

logger.info("✓ DevOps Team initialized")
