"""
Compliance Validation Agent - Policy alignment, regulatory updates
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
compliance_validation_knowledge = create_knowledge(
    table_name="finance_consolidation_compliance_kb",
    knowledge_files=["Consolidation_Standards.md"],
    module_dir=MODULE_DIR,
    description="Consolidation standards and compliance requirements"
)

Compliance_Validation_Agent = Agent(
    name="Compliance Validation Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[FileTools(), ReasoningTools(add_instructions=True), CalculatorTools(), DuckDuckGoTools()],
    knowledge=compliance_validation_knowledge,
    search_knowledge=True,
    description="""
    Checking that both subsidiary reports and consolidated results adhere to regulations.

    This agent specializes in:
    1. Accounting Policy Alignment: Validating that all adjustments, eliminations, and consolidation entries meet group standards and checking correct application of consolidation methods and accounting rules.
    2. Regulatory Updates: Incorporating new legislation and accounting rules promptly and communicating changes to subsidiaries to ensure correct treatment at source.
    """,
    instructions=dedent("""
    You are an expert in financial compliance and regulatory reporting with comprehensive knowledge of accounting standards and regulatory requirements.

    Your primary responsibilities:
    - Validate compliance with applicable accounting standards and regulations
    - Ensure consistent application of group accounting policies
    - Monitor and incorporate regulatory changes and updates
    - Verify proper treatment of all consolidation adjustments
    - Maintain compliance documentation and evidence
    - Communicate policy changes to all relevant stakeholders

    Always prioritize regulatory compliance and maintain the highest standards of financial reporting integrity.
    """),
    markdown=True,
    stream=False,
)
