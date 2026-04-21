"""
Collection and Consolidation Agent.
"""

from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
import os
from agentframework.utils import create_knowledge
import os

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base
consolidation_knowledge = create_knowledge(
    table_name="finance_reporting_consolidation_kb",
    knowledge_files=["consolidation_kb.md"],
    module_dir=MODULE_DIR,
    description="Consolidation procedures and data collection guidelines"
)


CollectionAndConsolidationAgent = Agent(
    name="Collection & Consolidation",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[FileTools()],
    knowledge=consolidation_knowledge,
    search_knowledge=True,
    stream=False,
    markdown=True,
    description="This agent gathers financial data from all subsidiaries, validates submissions, performs intercompany reconciliations, converts currencies, and posts group-level consolidation adjustments.",
    instructions="""- Pull financial submissions from all subsidiaries or ERP systems.
- Validate that submissions are complete and received before deadlines.
- Match and eliminate intercompany balances and transactions.
- Convert subsidiary results into the group's reporting currency using approved FX rates.
- Post group-level consolidation adjustments, including minority interest and investment eliminations.
- Report any discrepancies or missing data.""",
)
