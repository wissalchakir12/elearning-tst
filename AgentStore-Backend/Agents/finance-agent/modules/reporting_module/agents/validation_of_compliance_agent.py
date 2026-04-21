"""
Validation of Compliance Agent.
"""

from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge
import os

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base
compliance_validation_knowledge = create_knowledge(
    table_name="finance_reporting_compliance_validation_kb",
    knowledge_files=["compliance_validation_kb.md"],
    module_dir=MODULE_DIR,
    description="Compliance validation rules and regulatory requirements"
)

# Build tools list
tools = [FileTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

ValidationOfComplianceAgent = Agent(
    name="Validation of Compliance",
    model=gpt_4o or DEFAULT_MODEL,
    tools=tools,
    knowledge=compliance_validation_knowledge,
    search_knowledge=True,
    stream=False,
    markdown=True,
    description="This agent validates that subsidiary financial submissions comply with group accounting standards. It checks local GAAP adjustments, FX translation, intercompany eliminations, and adoption of new policies. It flags deviations and suggests corrective actions.",
    instructions="""- Always reference the knowledge base for compliance rules and standards first.
- Compare subsidiary submissions to group policies, IFRS, and approved FX rates.
- Flag deviations and provide suggested corrective actions.
- Summarize adoption of new accounting standards across subsidiaries.
- If data is missing or inconsistent, advise on reconciliation steps.
Note: If you need to search the web for more details, use ExaTools().""",
)
