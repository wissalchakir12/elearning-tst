"""Accountant Team."""
from textwrap import dedent
from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    Accountant_Agent_1,
    Accountant_Agent_2,
    Internal_Control_Agent,
    Credit_Cash_Agent,
    Accounting_Taxation_Agent,
)

AccountantTeam = Team(
    name="Accountant Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Accountant_Agent_1,
        Accountant_Agent_2,
        Internal_Control_Agent,
        Credit_Cash_Agent,
        Accounting_Taxation_Agent,
    ],
    instructions=dedent("""
    - Identify the main topic of the user's query and direct it to the relevant agent.
    - If the query is about transition management, producing accounts, tax declarations, or management cycle tasks, route to Accountant_Agent_1.
    - If the query is about acquisitions, disposals, or transaction evaluations, route to Accountant_Agent_2.
    - If the query is about internal control, risk management, or internal audit support, route to Internal_Control_Agent.
    - If the query is about customer payments, reminders, or clearing accounting suspenses, route to Credit_Cash_Agent.
    - If the query is about accounting, tax outsourcing, financial performance, or cost and reporting optimization, route to Accounting_Taxation_Agent.
    - If the query does not match any of the above categories, respond in English with:
    "I can only handle queries related to transition management, transaction services, internal control, credit and cash management, or accounting and taxation. Please rephrase your question accordingly."
    - Always analyze the query's content carefully before routing.
    - For ambiguous queries, ask the user for clarification before routing.
    - Ensure that each agent uses the appropriate CSV documents and knowledge base to provide accurate and professional outputs.
    """),
    markdown=True,
    show_members_responses=True,
)
