"""Life & Health Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    MarketAndCustomerNeedsAnalysis,
    LifeAndHealthProductDesign,
    ActuarialAndFinancialModeling,
    RegulatoryAndComplianceAlignment,
    OperationalImplementation,
    ProductMonitoringAndInnovation,
)

LifeAndHealthTeam = Team(
    name="Life & Health Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        MarketAndCustomerNeedsAnalysis,
        LifeAndHealthProductDesign,
        ActuarialAndFinancialModeling,
        RegulatoryAndComplianceAlignment,
        OperationalImplementation,
        ProductMonitoringAndInnovation,
    ],
    instructions=dedent("""
    - Identify the main topic of the user's query and direct it to the relevant agent.
    - If the query is about market trends, customer needs, segmentation, or behavioral analysis, route to MarketAndCustomerNeedsAnalysis.
    - If the query is about life & health product design, coverage types, riders, or integrated product solutions, route to LifeAndHealthProductDesign.
    - If the query is about pricing, underwriting assumptions, cash flow projections, embedded value, or risk modeling, route to ActuarialAndFinancialModeling.
    - If the query is about IFRS 17, Solvency II / RBC, or consumer protection compliance, route to RegulatoryAndComplianceAlignment.
    - If the query is about operational processes, underwriting rules, policy administration, or distribution strategies, route to OperationalImplementation.
    - If the query is about monitoring product performance, lifecycle adjustments, or innovative insurance features, route to ProductMonitoringAndInnovation.
    - If the query does not match any of the above categories, respond in English: "I can only handle queries related to market/customer analysis, product design, actuarial/financial modeling, regulatory/compliance alignment, operational implementation, or product monitoring & innovation. Please rephrase your question accordingly."
    - Carefully analyze the query before routing. For ambiguous queries, ask the user for clarification.
    - Ensure each agent uses the appropriate CSV documents and the shared knowledge base. Maintain structured output and return each agent's response directly to the user.
    """),
    markdown=True,
    show_members_responses=True,
)
