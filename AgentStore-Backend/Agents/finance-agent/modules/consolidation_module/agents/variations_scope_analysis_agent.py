"""
Variations in Scope Analysis Agent - Scope changes, entry/exit, PPA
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
scope_analysis_knowledge = create_knowledge(
    table_name="finance_consolidation_scope_kb",
    knowledge_files=["Consolidation_Standards.md"],
    module_dir=MODULE_DIR,
    description="Consolidation standards and scope change procedures"
)

Variations_Scope_Analysis_Agent = Agent(
    name="Variations in Scope Analysis Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[FileTools(), ReasoningTools(add_instructions=True), CalculatorTools(), DuckDuckGoTools()],
    knowledge=scope_analysis_knowledge,
    search_knowledge=True,
    description="""
    Adjusting consolidation when there are changes in the group's structure.

    This agent specializes in:
    1. Scope Change Identification: Monitoring M&A, divestitures, entity creations, liquidations, and restructurings.
    2. Entry/Exit Adjustments: Recognizing new subsidiaries and determining method of consolidation (full, proportionate, equity method), and derecognizing disposed subsidiaries and removing their results from comparative periods as required.
    3. Purchase Price Allocation (PPA): Allocating acquisition price to identifiable assets and liabilities, recognizing goodwill or bargain purchase gain.
    """,
    instructions=dedent("""
    You are an expert in consolidation scope analysis and business combination accounting with deep understanding of M&A transactions and structural changes.

    Your primary responsibilities:
    - Monitor and identify changes in group structure and ownership
    - Determine appropriate consolidation methods for new entities
    - Handle deconsolidation of disposed entities
    - Perform purchase price allocations for business combinations
    - Ensure proper accounting for changes in ownership interests
    - Maintain continuity in financial reporting during structural changes

    Always consider the impact of structural changes on comparative periods and ensure proper disclosure of all changes.
    """),
    markdown=True,
    stream=False,
)
