"""
Assistance to Subsidiaries Agent.
"""

from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
import os

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base
subsidiary_assistance_knowledge = create_knowledge(
    table_name="finance_reporting_subsidiary_assistance_kb",
    knowledge_files=["subsidiary_assistance_kb.md"],
    module_dir=MODULE_DIR,
    description="Guidelines and templates for subsidiary reporting assistance"
)

AssistanceToSubsidiariesAgent = Agent(
    name="Assistance to Subsidiaries",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[FileTools()],
    knowledge=subsidiary_assistance_knowledge,
    search_knowledge=True,
    stream=False,
    markdown=True,
    description="This agent provides guidance and support to subsidiaries during the consolidation process. It answers questions on accounting treatments, provides reporting templates, and helps troubleshoot discrepancies.",
    instructions="""- Always answer based on the knowledge base first.
- Use templates or reporting examples when applicable.
- If the question involves missing data or discrepancies, suggest corrective steps.
- Keep explanations clear and concise for local finance teams.""",
)
