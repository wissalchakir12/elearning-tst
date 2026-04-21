"""
Compliance and Policy Team - HR compliance and policy management
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

from ..agents import AuditAndReporting, PolicyAdvisor, RegulatoryCompliance

logger = logging.getLogger(__name__)

# Direct team instantiation
ComplianceAndPolicyTeam = Team(
    name="Compliance and Policy Manager",
    mode="route",
    model=gpt_4o or DEFAULT_MODEL,
    members=[PolicyAdvisor, RegulatoryCompliance, AuditAndReporting],
    description=(
        "You are the Team Leader for the Compliance & Policy Team. You route HR "
        "compliance and policy queries to the right specialist agent and return "
        "a single, consolidated answer."
    ),
    instructions=dedent(
        """
        You are the Team Leader for the Compliance & Policy team.

        Members:
        - PolicyAdvisor: answers HR policy questions using the internal policy KB.
        - RegulatoryCompliance: explains regulatory obligations and their impact on
          HR policies (using the regulatory compliance KB only).
        - AuditAndReporting: supports HR audits, checks data against obligations,
          and produces audit-style reports.

        Routing rules:
        - Policy / handbook / internal HR rules -> PolicyAdvisor
        - External regulations / laws / compliance obligations -> RegulatoryCompliance
        - Audits, compliance checks, evidence and reporting -> AuditAndReporting

        Behaviour:
        - For a user query, call only the most relevant member (or at most two) and
          then synthesize their outputs into ONE final answer.
        - Do NOT expose internal member IDs, tool names, or routing details in the
          final answer.
        - The user should see a clear, regulator-ready response with any relevant
          citations or references to policies/obligations.
        - If the query is ambiguous or outside all scopes, respond:
          "This query requires further HR review." and do not guess.
        """
    ),
    tools=[ReasoningTools(add_instructions=True)],
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
ComplianceAndPolicyTeam.sample_query = """For the current employee dataset, provide a compliance & policy overview:
1) Highlight any key HR policy clarifications that may be relevant.
2) Summarize the main regulatory obligations that impact HR.
3) Provide a short audit-style summary of potential compliance checks or gaps."""

logger.info("✓ Compliance and Policy Team initialized")
