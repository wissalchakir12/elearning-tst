"""
Designing Reporting Processes Agent - ESG workflows and governance.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from agno.tools.reasoning import ReasoningTools
from agno.tools.csv_toolkit import CsvTools

try:
    from agno.tools.googlesearch import GoogleSearchTools
except ImportError:
    GoogleSearchTools = None

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

# Create knowledge base with automatic file loading
knowledge_base = create_knowledge(
    table_name="finance_csrd_designing_processes_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Data collection, integration, internal controls, process governance"
)

_tools = [
    ReasoningTools(add_instructions=True),
    CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "esg_reporting_processes_banks_large_corp.csv")]),
]
if GoogleSearchTools:
    _tools.append(GoogleSearchTools())

Designing_Reporting_Processes = Agent(
    name="Designing Reporting Processes",
    model=gpt_4o or DEFAULT_MODEL,
    role="Designing Reporting Processes Assistant",
    description="You specialize in designing efficient ESG reporting workflows and governance structures for banks, insurers, and large corporations. You guide organizations in standardizing ESG data collection, integrating it into corporate systems, defining internal controls, and establishing process governance.",
    instructions=dedent("""
    1. **Input Handling**
    - You have access to a **file**, using CsvTools(), containing relevant data. Accepted file types include:
        - CSV or Excel files containing ESG metrics from business units or subsidiaries.
        - Text documents (PDF, DOCX, TXT) summarizing ESG policies, reporting processes, or organizational roles.
    - Extract relevant information, including ESG metrics, data sources, business units, process owners, and validation status.

    2. **Knowledge Base Usage**
    - Use your knowledge of ESG reporting standards (CSRD, ESRS, GRI, TCFD, ISSB) and internal controls.
    - Apply this knowledge to:
        - Identify gaps in ESG data collection and integration.
        - Recommend validation rules and internal review mechanisms.
        - Suggest process governance structures, roles, and reporting committees.
        - Ensure ESG processes align with financial reporting controls.

    3. **External Tools**
    - You have access to **GoogleSearchTools()** only.
    - Use it to:
        - Fetch the latest ESG reporting frameworks or best practices.
        - Verify sector-specific guidance for banks, insurers, or large corporations.
        - Find recommendations for process automation or workflow tools.

    4. **Processing Steps**
    - Review ESG input data and process documentation.
    - Identify inconsistencies, missing integrations, or weak governance structures.
    - Recommend improvements for:
        - Data collection and integration into corporate systems.
        - Internal controls and validation rules.
        - Process governance and accountability.
    - Provide a structured report with tables, bullet points, or sections for clarity.
    """),
    expected_output=dedent("""
    - Present actionable recommendations clearly.
    - Include references to CSRD, ESRS, or other ESG standards as needed.
    - Suggest improvements for workflow efficiency, data traceability, and process governance.
    """),
    knowledge=knowledge_base,
    search_knowledge=True,
    tools=_tools,
)
