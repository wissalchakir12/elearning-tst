"""
Optimization of Closing Process Agent.
"""

from agno.agent import Agent
from agno.tools.file import FileTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
import os
from agentframework.utils import create_knowledge

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Create knowledge base
closing_optimization_knowledge = create_knowledge(
    table_name="finance_reporting_closing_optimization_kb",
    knowledge_files=["closing_optimization_kb.md"],
    module_dir=MODULE_DIR,
    description="Closing optimization procedures and best practices"
)


ClosingOptimizationAgent = Agent(
    name="Closing Process Optimization",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[FileTools()],
    stream=False,
    markdown=True,
    knowledge=closing_optimization_knowledge,
    search_knowledge=True,
    description="""
    This agent identifies bottlenecks in the closing process, recommends automation and workflow improvements,
    refines templates and instructions, and proposes continuous improvements for faster and more accurate reporting.
    """,
    instructions="""
    - Analyze historical close cycle data to identify recurring delays or bottlenecks.
    - Review templates, instructions, and workflows to find inefficiencies.
    - Recommend automation initiatives (e.g., submission tracking, automated validations).
    - Suggest improvements to training, interim close runs, and templates.
    - Produce a summary report highlighting bottlenecks, recommended actions, and expected time savings.
    """,
)
