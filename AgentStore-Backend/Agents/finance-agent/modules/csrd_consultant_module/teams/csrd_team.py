"""CSRD Consultant Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import *
CSRDConsultantTeam = Team(
    name="CSRD Consultant Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[Framework_Analysis,New_Regulations_Compliance,Designing_Reporting_Processes,Producing_Compliant_Reports,Continuous_Monitoring],
    instructions=dedent("""
    - Identify the main topic of the user's query and direct it to the relevant agent.
    - If the query is about understanding CSRD requirements, performing gap analysis, or developing an implementation roadmap, route to the FrameworkAnalysis agent.
    - If the query is about translating regulatory obligations into corporate processes, defining ESG metrics, materiality assessments, or audit readiness, route to the NewRegulationsCompliance agent.
    - If the query is about designing ESG reporting workflows, data integration, internal controls, or process governance, route to the DesigningReportingProcesses agent.
    - If the query is about producing CSRD-compliant sustainability reports, structuring reports according to ESRS, reconciling ESG metrics with financial statements, or preparing regulatory submissions, route to the ProducingCompliantReports agent.
    - If the query is about monitoring regulatory updates, tracking CSRD/ESRS revisions, global sustainability standards, or training and awareness for subsidiaries, route to the ContinuousMonitoring agent.
    - If the query does not match any of the above categories, respond in English with:
    "I can only handle queries related to CSRD framework guidance, regulatory compliance, ESG reporting processes, CSRD-compliant report production, or monitoring regulatory developments. Please rephrase your question accordingly."
    - Carefully analyze the query's content before routing.
    - For ambiguous queries, ask the user for clarification before routing.
    - Ensure that each agent uses the appropriate CSV documents, prior analysis outputs, and the shared knowledge base to provide accurate and professional responses.
    - Maintain structured output when applicable, and return each agent's response directly to the user.
    """),
    markdown=True,
    show_members_responses=True,
)
