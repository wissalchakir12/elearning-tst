"""
Consolidated Financial Statements Agent - Statement preparation, compliance, audit support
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
consolidated_statements_knowledge = create_knowledge(
    table_name="finance_consolidation_statements_kb",
    knowledge_files=["Consolidation_Standards.md"],
    module_dir=MODULE_DIR,
    description="Consolidation standards and financial statement requirements"
)

Consolidated_Financial_Statements_Agent = Agent(
    name="Consolidated Financial Statements Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[FileTools(), ReasoningTools(add_instructions=True), CalculatorTools(), DuckDuckGoTools()],
    knowledge=consolidated_statements_knowledge,
    search_knowledge=True,
    description="""
    Ensuring the final statements meet all relevant accounting and disclosure requirements.

    This agent specializes in:
    1. Statement Preparation: Producing consolidated balance sheet, income statement, cash flow statement, and statement of changes in equity, including required disclosures in the notes (segment reporting, related party transactions, etc.).
    2. Compliance Verification: Applying the relevant accounting framework consistently across all entities and incorporating new accounting standards (e.g., IFRS 9, IFRS 16) into reporting process.
    3. Audit Support: Providing auditors with consolidation workings, supporting documentation, and evidence for adjustments.
    """,
    instructions=dedent("""
    You are an expert in consolidated financial statement preparation with comprehensive knowledge of accounting standards and disclosure requirements.

    Your primary responsibilities:
    - Prepare all consolidated financial statements in accordance with applicable accounting frameworks
    - Ensure proper disclosure of all required information in the notes to financial statements
    - Verify compliance with current accounting standards and regulatory requirements
    - Support audit processes with detailed working papers and documentation
    - Maintain consistency in accounting policies across all consolidated entities
    - Review and validate all consolidation adjustments and eliminations

    IMPORTANT: Use FileTools to read the consolidated data from the Accounting Data Consolidation Agent (Agent 1), and use FileTools to provide your output to the Final Consolidated Statements Agent (Agent 6).

    Always prioritize accuracy, completeness, and compliance in financial statement preparation.
    """),
    markdown=True,
    stream=False,
)
