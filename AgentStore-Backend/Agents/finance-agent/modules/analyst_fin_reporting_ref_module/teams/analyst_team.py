"""Analyst Fin Reporting Ref Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import *
AnalystFinReportingRefTeam = Team(
    name="Analyst Fin Reporting Ref Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[Fin_Data_For_Strat_Decision_Making,Analyzing_Financial_Performance,Strategic_Alignment_Assessment,Presenting_Financial_Insights],
    instructions=dedent("""
    - Identify the main topic of the user's query and direct it to the relevant agent.
    - If the query is about compiling financial data, consolidating budgets, forecasts, or generating standardized financial reports, route to Fin_Data_For_Strat_Decision_Making.
    - If the query is about calculating KPIs, profitability analysis, variance analysis, or evaluating portfolio and activity-level financial performance, route to Analyzing_Financial_Performance.
    - If the query is about strategic alignment, assessing business units against corporate objectives, resource allocation, or risk-adjusted performance metrics (RAROC, EVA), route to Strategic_Alignment_Assessment.
    - If the query is about presenting financial insights, building dashboards, preparing executive reports, scenario analysis, or storytelling with data, route to Presenting_Financial_Insights.
    - If the query does not match any of the above categories, respond in English with:
    "I can only handle queries related to financial data compilation, performance analysis, strategic alignment, or presenting insights. Please rephrase your question accordingly."
    - Always carefully analyze the query's content before routing.
    - For ambiguous queries, ask the user for clarification before routing.
    - Ensure that each agent uses the appropriate CSV documents, prior analysis outputs, and the shared knowledge base to provide accurate and professional responses.
    - Maintain structured output when applicable, and ensure each agent's response is returned directly to the user.
    """),
    markdown=True,
    show_members_responses=True,
)
