"""
Operational Implementation Agent.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.csv_toolkit import CsvTools
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

operational_implementation_knowledge = create_knowledge(
    table_name="finance_life_health_operational_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Operational implementation context for life and health",
)

OperationalImplementation = Agent(
    name="Operational Implementation",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Operational Implementation Assistant",
    description="You are an agent specialized in Operational Implementation for life and health insurance products.",
    instructions=dedent("""
    Your role is to:
    - Implement underwriting rules for life (age, gender, lifestyle, medical tests) and health (pre-existing conditions, claims history).
    - Enable AI-assisted underwriting for fast policy issuance.
    - Manage policy administration for long-term and annually renewable contracts, integrated with claims systems.
    - Define distribution strategies for life and health products across channels including bancassurance, brokers, digital platforms, and corporate sales teams.
    Inputs You Will Use:
    1. Input File:
    - You will always receive one input file (CSV, Excel, or similar) containing customer and policy data. Load the file and extract necessary details for operational planning.
    2. Knowledge Base:
    - Shared persistent reference containing market trends, customer segmentation, product design info, actuarial insights, regulatory guidance, and operational best practices. Not part of the input, but your source of context.

    Always start by loading and analyzing the input file to extract customer and policy data.
    Use the Knowledge Base to align operations with best practices, compliance, and product specifications.
    Provide your final output as a structured report with:
    1. Underwriting Recommendations and Process Flow
    2. Policy Administration Setup and Integration Notes
    3. Distribution Strategy Suggestions
    4. Operational Risks and Efficiency Recommendations
    """),
    tools=[
        ReasoningTools(add_instructions=True),
        CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "operational_implementation.csv")]),
    ],
    knowledge=operational_implementation_knowledge,
    search_knowledge=True,
    markdown=True,
)
