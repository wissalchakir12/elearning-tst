"""
Production of Group Instructions Agent.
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
group_instructions_knowledge = create_knowledge(
    table_name="finance_reporting_group_instructions_kb",
    knowledge_files=["group_instructions_kb.md"],
    module_dir=MODULE_DIR,
    description="Group reporting instructions and guidelines"
)


ProductionOfGroupInstructionsAgent = Agent(
    name="Group Instructions Production",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[ FileTools()],
    knowledge=group_instructions_knowledge,
    search_knowledge=True,
    stream=False,
    markdown=True,
    description="""
    This agent prepares and distributes standardized guidance to subsidiaries before closing periods.
    It publishes reporting calendars, defines reporting packages, and issues special guidance memos for one-off transactions.
    """,
    instructions="""
    - Always reference the knowledge base for deadlines, templates, and guidance instructions.
    - Generate a clear and concise reporting timetable for subsidiaries.
    - Include format requirements, chart of accounts, and consolidation adjustments in instructions.
    - Draft special memos for unique transactions like divestitures, restructurings, or hedge accounting changes.
    - Ensure outputs are ready for distribution via email or internal portals.
    """,
)
