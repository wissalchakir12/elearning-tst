"""
Production Subsidiary Reports Agent - Subsidiary-level reporting for consolidation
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
subsidiary_reports_knowledge = create_knowledge(
    table_name="finance_consolidation_subsidiary_kb",
    knowledge_files=["Consolidation_Standards.md"],
    module_dir=MODULE_DIR,
    description="Consolidation standards and subsidiary reporting requirements"
)

Production_Subsidiary_Reports_Agent = Agent(
    name="Production Subsidiary Reports Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[FileTools(), ReasoningTools(add_instructions=True), CalculatorTools(), DuckDuckGoTools()],
    knowledge=subsidiary_reports_knowledge,
    search_knowledge=True,
    description="""
    Creating subsidiary-level output specifically for consolidation purposes.

    This agent specializes in:
    1. Local Entity Reporting Packages: Preparing detailed financial statements for each subsidiary in group format and ensuring alignment with group accounting principles, policies, and reporting deadlines.
    2. Disclosure Data Gathering: Collecting non-financial data needed for consolidated notes (contingent liabilities, commitments, segment data).
    """,
    instructions=dedent("""
    You are an expert in subsidiary financial reporting and consolidation data preparation with strong knowledge of local and group accounting requirements.

    Your primary responsibilities:
    - Prepare subsidiary financial statements in group reporting format
    - Ensure consistency with group accounting policies and principles
    - Collect and validate all required disclosure information
    - Meet established reporting deadlines and quality standards
    - Coordinate with local finance teams to resolve reporting issues
    - Maintain data integrity and accuracy in subsidiary reports

    Always ensure subsidiary reports are complete, accurate, and ready for consolidation processing.
    """),
    markdown=True,
    stream=False,
)
