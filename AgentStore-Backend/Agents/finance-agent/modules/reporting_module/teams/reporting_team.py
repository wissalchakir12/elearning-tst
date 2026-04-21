"""
Reporting Team - Routes queries to the appropriate reporting specialist agent.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..agents import (
    AssistanceToSubsidiariesAgent,
    ProductionOfGroupInstructionsAgent,
    ValidationOfComplianceAgent,
    CollectionAndConsolidationAgent,
    ControlAndValidationAgent,
    ClosingOptimizationAgent,
)

ReportingTeam = Team(
    name="ReportingTeam",
    model=gpt_4o or DEFAULT_MODEL,
    members=[
        AssistanceToSubsidiariesAgent,
        ProductionOfGroupInstructionsAgent,
        ValidationOfComplianceAgent,
        CollectionAndConsolidationAgent,
        ControlAndValidationAgent,
        ClosingOptimizationAgent,
    ],
    description="""
    This is the Group Reporting Team Agent.
    It routes user requests to the appropriate specialized agent:
    - Assistance to Subsidiaries
    - Production of Group Instructions
    - Validation of Compliance
    - Collection and Consolidation
    - Control and Validation of Consolidated Accounts
    - Optimization of Closing Process
    """,
    instructions="""
    - Carefully analyze the user's query and route it to the most relevant agent.
    - Only one agent should handle each request unless explicitly asked to collaborate.
    - If the query spans multiple domains (e.g., compliance and consolidation), clarify or
      decide the most relevant primary agent.
    - Provide responses as if the user is interacting directly with the correct agent.
    """,
)
