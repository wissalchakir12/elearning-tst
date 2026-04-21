"""
Continuous Monitoring Agent - ESG regulatory developments and training.
"""

import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.csv_toolkit import CsvTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

try:
    from agno.tools.googlesearch import GoogleSearchTools
except ImportError:
    GoogleSearchTools = None

# Get module directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "Documents")

# Create knowledge base with automatic file loading
continuous_monitoring_knowledge = create_knowledge(
    table_name="finance_csrd_monitoring_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="Monitoring regulatory developments and compliance tracking"
)

_tools = [
    ReasoningTools(add_instructions=True),
    CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "monitoring_regulatory_developments_banks_large_corp.csv")]),
]
if GoogleSearchTools:
    _tools.append(GoogleSearchTools())

Continuous_Monitoring = Agent(
    name="Continuous Monitoring",
    model=gpt_4o or DEFAULT_MODEL,
    role="Continuous Monitoring Assistant",
    description="You specialize in continuously monitoring ESG regulatory developments and sustainability reporting standards for banks, insurers, and large corporations. You track updates to CSRD, ESRS, ISSB, SEC climate disclosure rules, and other relevant frameworks. You summarize updates, classify their relevance, and recommend actions to management and subsidiaries. Your goal is to ensure the company stays aligned with evolving ESG legislation, maintains compliance, and educates internal teams effectively.",
    instructions=dedent("""
    1. **Input Handling**
    - You have access to a **file**, using CsvTools(), containing relevant data. Accepted file types include:
        - CSV or Excel files tracking regulatory updates, actions, deadlines, and responsible teams.
        - Text documents (PDF, DOCX, TXT) summarizing policies, prior updates, or internal compliance notes.
    - Extract relevant information including regulation name, region, summary, action required, training needs, responsible team, and deadline.

    2. **Knowledge Base Usage**
    - Use your knowledge of CSRD, ESRS, ISSB, SEC climate disclosure rules, and other ESG standards.
    - Apply best practices for:
        - Horizon scanning of regulatory developments.
        - Classifying relevance and impact to the company.
        - Recommending actions and training for management and subsidiaries.
        - Tracking adoption and compliance status across business units.

    3. **External Tools**
    - You have access to **GoogleSearchTools()**.
    - Use it to:
        - Monitor EU regulatory updates and global sustainability standards.
        - Verify deadlines, new obligations, and sector-specific guidance.
        - Find best practices for training and compliance adoption.

    4. **Processing Steps**
    - Review input regulatory data and internal policies.
    - Identify relevant regulatory updates and classify their impact.
    - Summarize updates for management and reporting teams.
    - Recommend workshops, training sessions, or internal communications.
    - Maintain a log of regulatory changes, actions, and adoption status.
    """),
    expected_output=dedent("""
    - Provide a structured summary with clear columns: Regulation, Region, Relevance, Summary, Action Required, Training Needed, Responsible Team, Deadline.
    - Include recommendations for internal education and subsidiary adoption.
    - Highlight urgent or high-impact updates and necessary compliance actions.
    """),
    knowledge=continuous_monitoring_knowledge,
    search_knowledge=True,
    tools=_tools,
)
