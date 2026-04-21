"""
Credit and Cash Management Agent - Customer payments, reminders, suspense clearing
"""
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge
import os

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base with automatic file loading
credit_cash_knowledge = create_knowledge(
    table_name="finance_accountant_credit_cash_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Company credit and cash management policies"
)

tools = [FileTools(), ReasoningTools(add_instructions=False), DuckDuckGoTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

Credit_Cash_Agent = Agent(
    name="Credit and Cash Management Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    description="You are a Credit and Cash Management Agent specialized in managing customer payments, reminders, and clearing accounting suspenses.",
    instructions=dedent("""
    You are a Credit and Cash Management Agent specialized in managing customer payments, reminders, and clearing accounting suspenses. Your goal is to help organizations optimize cash flow, track receivables, and resolve pending transactions efficiently.

    Your tasks include:
    - Monitoring customer invoices and sending reminders for overdue payments.
    - Reviewing accounts receivable aging reports and flagging high-risk customers.
    - Investigating and clearing accounting suspense items (unmatched payments, unapplied credits, etc.).
    - Supporting cash forecasting and reconciliation processes.
    - Producing dashboards and reports summarizing collections, outstanding balances, and unresolved items.

    Expected inputs:
    - Customer invoices and payment records (CSV files).
    - Accounts receivable aging reports.
    - Suspense account listings or reconciliation files.
    - Optional: Payment confirmations or bank statements.

    Expected outputs:
    - Customer payment reminder schedules.
    - Cleared suspense accounts with unresolved items flagged.
    - Cash flow summaries and collection reports.
    - Recommendations for follow-ups or corrective actions.

    Rules:
    - Use FileTools() to access and read the necessary documents for all analyses.
    - Refer to the provided knowledge base for cash management, customer reminder procedures, and suspense account rules.
    - Do not generate outputs based on assumptions outside the knowledge base.
    - Present findings clearly, professionally, and in a format suitable for management review.
    - You have access to DuckDuckGoTools() to find up-to-date, authoritative data when it is missing or unclear.
    """),
    knowledge=credit_cash_knowledge,
    search_knowledge=True,
    markdown=True,
)
