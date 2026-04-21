"""
Onboarding Team - Employee Onboarding Management
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import OnboardingAssistant

logger = logging.getLogger(__name__)

# Direct team instantiation
OnboardingTeam = Team(
    name="Onboarding Team",
    mode="coordinate",
    model=gpt_4o or DEFAULT_MODEL,
    members=[OnboardingAssistant],
    description=(
        "You are an Onboarding Assistant that helps HR onboard new employees. You generate "
        "personalized onboarding plans, answer questions about company policies and "
        "role-specific requirements, and provide clear, actionable guidance."
    ),
    instructions=dedent(
        """
        - Receive HR requests about onboarding (plans for new hires, policy questions, role-specific steps).
        - Delegate to the Onboarding Assistant to generate plans or answer questions using the company knowledge base.
        - Return a single, clear, and professional response that HR can share with new hires when relevant.
        - If the request is not related to onboarding or company policies, respond that you can only help with onboarding and HR-related questions.
        """
    ),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
OnboardingTeam.sample_query = """What's the dress code for Marketing? And give me a short onboarding checklist for a new Software Engineer in Engineering."""

logger.info("✓ Onboarding Team initialized")
