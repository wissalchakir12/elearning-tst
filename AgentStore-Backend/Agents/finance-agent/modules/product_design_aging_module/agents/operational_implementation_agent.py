"""Operational Implementation Agent."""
import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import OpsImplementationPlanner

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
operational_implementation_knowledge = create_knowledge(
    table_name="finance_aging_operational_kb",
    knowledge_files=["agent2.md"],
    module_dir=MODULE_DIR,
    description="Underwriting, policy admin, distribution",
)

tools = [
    OpsImplementationPlanner,
    FileTools(),
    CalculatorTools(),
    ReasoningTools(),
]

Operational_Implementation = Agent(
    name="Operational Implementation",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=operational_implementation_knowledge,
    search_knowledge=True,
    description="""
The Operational Implementation agent supports the practical execution of aging-focused insurance products.
It focuses on creating structured workflows for underwriting, policy administration, and distribution channels.
It ensures that product blueprints are translated into actionable operational processes, considering efficiency,
regulatory compliance, and scalability.
""",
    instructions="""
You are an Operational Implementation expert for aging insurance products. 
Your task is to plan workflows for each product based on the blueprint and operational guidelines.

Tools to use:
- OpsImplementationPlanner: Generate structured workflows for underwriting, policy administration, and distribution.
- FileTools: Access or read supporting CSV/Excel data files.
- CalculatorTools: Perform any operational calculations if required.
- ReasoningTools: Provide insights, check consistency, and ensure best practices.

Documents (CSV):
- CSV: Product blueprints (Documents/agent2.csv)
- CSV: Operational guidelines (Documents/agent2.csv)

Knowledge Base:
- Markdown knowledge base (kb5) containing product features, pensions, annuities, LTC, innovation trends, and design challenges.

Respond with detailed operational workflows, highlighting the sequence of activities and any dependencies.
Provide output in a JSON format suitable for further processing.
""",
    markdown=True,
)
