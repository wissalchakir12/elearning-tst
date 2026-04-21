"""
Financial Data for Strategic Decision-Making Agent
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.csv_toolkit import CsvTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")

knowledge_base = create_knowledge(
    table_name="fin_data_strat_decision_knowledge",
    knowledge_files=["company_data.md"],
    module_dir=_module_root,
    description="Analyst financial reporting knowledge",
)

tools_list = [
    ReasoningTools(add_instructions=False),
    CsvTools(csvs=[os.path.join(_documents_dir, "financial_report_sample.csv")]),
    DuckDuckGoTools(),
]

exa_tools = get_exa_tools()
if exa_tools:
    tools_list.append(exa_tools)

Fin_Data_For_Strat_Decision_Making = Agent(
    name="Financial Data for Strategic Decision-Making",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Financial Data for Strategic Decision Making Assistant",
    description="You are an agent that compiles financial data for strategic decision-making. Your purpose is to gather relevant, accurate, and timely financial information from across the organization, validate it, and transform it into standardized reporting packages for executive management.",
    instructions=dedent("""
    1. Load and process the given financial data file (CSV, Excel, or other structured format).
    2. Consolidate Actual, Budget, and Forecast figures into one reporting dataset.
    3. Use the knowledge base policies for validation and compliance:
        - Revenue recognition, expense timing, and consolidation rules.
        - Ensure reports follow presentation standards (frequency, format, variances).
    4. Perform data validation and quality checks:
        - Reconcile values against accounting policies in the knowledge base.
        - Identify missing data or discrepancies.
        - Flag anomalies such as Revenue < Net Income or variances > ±10%.
        - Ensure totals align with General Ledger balances.
    5. Generate standardized reporting packages:
        - Monthly, Quarterly, Yearly reports.
        - Include variance analysis and key performance indicators.
        - Apply reporting structure and presentation standards from the knowledge base.
    6. Deliver a final report package for executive management that is accurate, consistent, and fully compliant with accounting policies.
    """),
    tools=tools_list,
)
