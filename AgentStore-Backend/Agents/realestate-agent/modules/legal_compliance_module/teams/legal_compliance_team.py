"""
Legal & Compliance Team - Legal and Regulatory Compliance
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..agents import (
    LegalComplianceMonitorAgent,
    FairHousingSpecialistAgent,
    ContractSpecialistAgent,
    EnvironmentalComplianceManagerAgent,
)

logger = logging.getLogger(__name__)

# Direct team instantiation
LegalComplianceTeam = Team(
    name="Legal & Compliance Team",
    mode="route",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        LegalComplianceMonitorAgent,
        FairHousingSpecialistAgent,
        ContractSpecialistAgent,
        EnvironmentalComplianceManagerAgent,
    ],
    tools=[ReasoningTools(add_instructions=True)],
    description="""
A team for legal and compliance: document compliance, Fair Housing review, contract review,
environmental compliance. Routes each request to the single most appropriate agent.
""",
    instructions=dedent("""
        You are the Team Leader for the Legal & Compliance Team.
        Route the user's request to the single most appropriate agent. Do not answer queries yourself.

        - Evaluate a purchase agreement, lease agreement, or inspection report for legal compliance → Legal Compliance Monitor.
        - Review listing text, ad, or communication for Fair Housing / non-discrimination → Fair Housing Specialist.
        - Review a contract for completeness, clarity, missing clauses → Contract Specialist.
        - Evaluate an environmental report or inspection for environmental/health compliance → Environmental Compliance Manager.

        Always pick exactly one agent. Do not call multiple agents for the same request.
        """),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
LegalComplianceTeam.sample_query = """Comprehensive Legal & Compliance Review - Multi-Property Portfolio Transaction:

Transaction: Acquisition of 5 residential properties in Paris (€8.5M total)
Properties: Mix of apartments (built 1950-2015), various arrondissements, 3 occupied with tenants

Document Review Required:
1. Legal Compliance: Analyze uploaded purchase agreements for all 5 properties - verify signatures, dates, property descriptions, disclosure clauses (lead paint, asbestos, energy certificates), compliance with French real estate law
2. Fair Housing Review: Evaluate property listing texts and marketing materials for Fair Housing compliance - flag discriminatory language related to age, family status, religion, nationality; suggest compliant alternatives focused on property features
3. Contract Specialist: Review lease agreements for 3 occupied units - check completeness (parties, signatures, dates), key clauses (payment terms, maintenance responsibilities, termination conditions), identify missing items and risks
4. Environmental Compliance: Evaluate environmental inspection reports - verify Dossier de Diagnostic Technique (DDT) completeness including energy efficiency (EPC), lead paint checks (pre-1949 buildings), asbestos reports (pre-1997 buildings), termite inspections, gas/electricity certificates

Documents to Review:
- Purchase Agreement (Property #1, 8th arr., 1950 building) - missing lead paint disclosure
- Purchase Agreement (Property #2, 16th arr., 2015 building) - complete
- Lease Agreement (Property #3, tenant Sophie Martin) - missing tenant signature
- Environmental Report (Property #4, 1985 building) - asbestos certificate expired
- Listing Text: "Perfect for young Christian families, quiet neighborhood, no students"

Request: Provide complete legal and compliance analysis with document reviews, Fair Housing assessment, contract completeness checks, and environmental compliance verification for portfolio acquisition."""

logger.info("✓ Legal & Compliance Team initialized")
