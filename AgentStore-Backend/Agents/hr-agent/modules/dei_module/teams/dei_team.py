"""
DEI Team - Diversity, Equity & Inclusion Manager
"""

import logging
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import DiversityAnalytics, BiasDetection, InclusionEngagement

logger = logging.getLogger(__name__)

# Direct team instantiation
DEITeam = Team(
    name="Diversity, Equity & Inclusion Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    members=[DiversityAnalytics, BiasDetection, InclusionEngagement],
    description=(
        "You are the Team Leader for the Diversity, Equity & Inclusion Team. "
        "You coordinate the three specialist agents (DiversityAnalytics, "
        "BiasDetection, InclusionEngagement) to answer DEI questions."
    ),
    instructions=dedent(
        """
        Your only goal is to produce a single, consolidated DEI report as the
        final answer. You orchestrate three members:

        - DiversityAnalytics (id: diversityanalytics)
        - BiasDetection (id: biasdetection)
        - InclusionEngagement (id: inclusionengagement)

        Rules:
        - When you delegate, ALWAYS use the member_id values exactly as above:
          "diversityanalytics", "biasdetection", "inclusionengagement".
        - NEVER ask the user to choose a member or show <member> blocks or
          internal metadata in the final answer.
        - Do not explain routing errors; silently retry with the correct
          lowercase member_id if needed.
        - Do not expose tool names, member IDs, or team internals. The user
          should only see the final human-readable DEI report.

        When handling a DEI query like the test prompt:
        1) Ask DiversityAnalytics (id: diversityanalytics) to analyze diversity
           KPIs: representation, pay equity, promotions. Summarize clearly.
        2) Ask BiasDetection (id: biasdetection) to detect potential bias in
           HR processes: recruitment, promotions, performance reviews,
           compensation. Summarize clearly.
        3) Ask InclusionEngagement (id: inclusionengagement) to summarize
           inclusion & engagement insights by demographic group.

        Then synthesize the three perspectives into a single, structured
        report with sections such as:
        - Executive summary
        - Diversity KPIs
        - Bias detection findings
        - Inclusion & engagement insights
        - Prioritized recommendations for HR / leadership

        The final answer must be a concise, well-structured narrative report,
        without any system, routing, or member-selection details.
        """
    ),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
DEITeam.sample_query = """Using the DEI data, provide a consolidated report: first analyze diversity KPIs (representation, pay equity, promotions), then detect potential bias in HR processes, and finally summarize inclusion & engagement insights by demographic group."""

logger.info("✓ DEI Team initialized")
