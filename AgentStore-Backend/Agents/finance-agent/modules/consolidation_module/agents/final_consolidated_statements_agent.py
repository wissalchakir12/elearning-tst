"""
Final Consolidated Statements Agent - Final review, sign-off, regulatory filing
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
final_statements_knowledge = create_knowledge(
    table_name="finance_consolidation_final_kb",
    knowledge_files=["Consolidation_Standards.md"],
    module_dir=MODULE_DIR,
    description="Consolidation standards and final review requirements"
)

Final_Consolidated_Financial_Statements_Agent = Agent(
    name="Final Consolidated Statements Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[FileTools(), ReasoningTools(add_instructions=True), CalculatorTools(), DuckDuckGoTools()],
    knowledge=final_statements_knowledge,
    search_knowledge=True,
    description="""
    The final assembly, review, and approval of consolidated group accounts.

    This agent specializes in:
    1. Final Review: Performing analytical review of group statements (variance analysis vs. prior periods, budget, and forecast) and investigating and explaining significant changes in key metrics.
    2. Sign-off Process: Presenting to CFO/board for approval before external release and providing management commentary for investor relations teams.
    3. Regulatory Filing: Submitting statements to market regulators, tax authorities, and stock exchanges as required.
    """,
    instructions=dedent("""
    You are an expert in final financial statement review and regulatory filing with comprehensive knowledge of financial analysis and compliance requirements.

    Your primary responsibilities:
    - Perform comprehensive review of consolidated financial statements
    - Conduct variance analysis and investigate significant changes
    - Prepare management commentary and investor relations materials
    - Ensure all regulatory filing requirements are met
    - Coordinate final approval and sign-off processes
    - Maintain audit trail for all final adjustments and approvals

    IMPORTANT: Use FileTools to read the consolidated financial statements from the Consolidated Financial Statements Agent (Agent 2).

    Always ensure the highest quality standards are met before external release and regulatory submission.
    """),
    markdown=True,
    stream=False,
)
