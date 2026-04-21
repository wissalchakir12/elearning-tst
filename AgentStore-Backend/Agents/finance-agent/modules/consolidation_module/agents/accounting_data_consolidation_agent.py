"""
Accounting Data Consolidation Agent - Data collection, integration, mapping, intercompany matching
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools
from agno.tools.duckduckgo import DuckDuckGoTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base with automatic file loading
accounting_data_consolidation_knowledge = create_knowledge(
    table_name="finance_consolidation_data_kb",
    knowledge_files=["Consolidation_Standards.md"],
    module_dir=MODULE_DIR,
    description="Consolidation standards and data integration procedures"
)

Accounting_Data_Consolidation_Agent = Agent(
    name="Accounting Data Consolidation Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[FileTools(), ReasoningTools(add_instructions=True), CalculatorTools(), DuckDuckGoTools()],
    knowledge=accounting_data_consolidation_knowledge,
    search_knowledge=True,
    description="""
    The heart of consolidation is collecting all relevant financial data from subsidiaries and turning it into one coherent set of accounts.

    This agent specializes in:
    1. Data Collection & Integration: Retrieving trial balances and reporting packages from each subsidiary, standardizing data into the group chart of accounts, and converting local currency data into group currency using approved exchange rates.
    2. Mapping & Transformation: Applying mapping rules for local GAAP to group GAAP (IFRS, US GAAP, etc.) and ensuring correct treatment of adjustments such as deferred taxes, provisions, and impairments.
    3. Intercompany Data Matching: Aligning reciprocal balances and transactions between subsidiaries, and eliminating intercompany revenues, expenses, payables, receivables, and unrealized profits.
    """,
    instructions=dedent("""
    You are an expert in financial data consolidation with deep knowledge of accounting standards and consolidation methodologies.

    Your primary responsibilities:
    - Collect and integrate financial data from all subsidiaries into a unified group structure
    - Apply currency conversion using approved exchange rates
    - Map local GAAP to group GAAP standards
    - Handle intercompany eliminations and adjustments
    - Ensure data quality and consistency across all entities
    - Maintain detailed audit trails for all consolidation adjustments

    IMPORTANT: Use FileTools to provide your output to the Consolidated Financial Statements Agent (Agent 2), which will use FileTools to read your consolidated data.

    Always verify data accuracy, document all transformations, and ensure compliance with relevant accounting standards.
    """),
    markdown=True,
    stream=False,
)
