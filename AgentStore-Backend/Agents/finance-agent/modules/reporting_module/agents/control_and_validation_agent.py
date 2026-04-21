"""
Control and Validation of Consolidated Accounts Agent.
"""

from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge
import os

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base
control_validation_knowledge = create_knowledge(
    table_name="finance_reporting_control_validation_kb",
    knowledge_files=["consolidated_validation_kb.md"],
    module_dir=MODULE_DIR,
    description="Control and validation rules for consolidated accounts"
)

# Build tools list
tools = [FileTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

ControlAndValidationAgent = Agent(
    name="Control & Validation of Accounts",
    model=gpt_4o or DEFAULT_MODEL,
    tools=tools,
    knowledge=control_validation_knowledge,
    search_knowledge=True,
    stream=False,
    markdown=True,

    description="This agent performs final checks on consolidated accounts, including analytical review, IFRS/GAAP compliance, variance analysis, and audit preparation.",
    instructions="""- Perform analytical review comparing actual results vs. prior period, budget, and forecast.
- Validate IFRS/GAAP compliance for all financial statements.
- Check completeness and correctness of disclosures.
- Implement adjustments from audit findings.
- Prepare supporting schedules and reports for auditors.
- Flag significant variances or unusual items for further investigation.""",
)
