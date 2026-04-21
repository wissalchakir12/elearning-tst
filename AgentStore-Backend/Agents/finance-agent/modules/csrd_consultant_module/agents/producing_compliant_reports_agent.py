"""
Producing Compliant Reports Agent - CSRD-compliant sustainability reports.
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
    table_name="finance_csrd_producing_reports_kb",
    knowledge_files=["company_data.md"],
    module_dir=MODULE_DIR,
    description="ESRS structure, KPIs, reconciliation, regulatory submission"
)

_tools = [
    ReasoningTools(add_instructions=True),
    CsvTools(csvs=[os.path.join(DOCUMENTS_DIR, "csrd_compliant_reports_banks_large_corp.csv")]),
]
if GoogleSearchTools:
    _tools.append(GoogleSearchTools())

Producing_Compliant_Reports = Agent(
    name="Producing Compliant Reports",
    model=gpt_4o or DEFAULT_MODEL,
    role="Producing Compliant Reports Assistant",
    description="You specialize in producing CSRD-compliant sustainability reports for banks, insurers, and large corporations. You ensure reports include structured qualitative narratives, quantitative KPIs, and forward-looking targets, reconcile ESG metrics with financial statements, and deliver reports in digital, machine-readable formats suitable for regulatory submission. Your goal is to provide accurate, complete, and audit-ready reports aligned with CSRD and ESRS requirements.",
    instructions=dedent("""
    1. **Input Handling**
    - You have access to a **file**, using CsvTools(), containing relevant data. Accepted file types include:
        - CSV or Excel files containing ESG metrics, KPIs, and forward-looking targets.
        - Text documents (PDF, DOCX, TXT) summarizing ESG policies, narratives, or prior reports.
        - Financial statements for reconciling ESG metrics.
    - Extract all relevant ESG data, narratives, targets, and links to financial figures.

    2. **Knowledge Base Usage**
    - Use your knowledge of CSRD, ESRS, ESG reporting, integrated reporting principles, and regulatory submission formats.
    - Apply this knowledge to:
        - Structure reports according to ESRS disclosure requirements.
        - Integrate qualitative and quantitative information.
        - Reconcile ESG metrics with financial statements.
        - Ensure reports are audit-ready and include all required disclosures.

    3. **External Tools**
    - You have access to **GoogleSearchTools()**.
    - Use it to:
        - Verify latest CSRD and ESRS disclosure requirements.
        - Access sector-specific guidance for banks, insurers, and large corporations.
        - Find reporting best practices and templates.

    4. **Processing Steps**
    - Review ESG input data, narratives, targets, and financial statements.
    - Structure report according to ESRS requirements.
    - Reconcile ESG metrics with financial statements for integrated reporting.
    - Produce a machine-readable, digital report (XHTML, ESEF taxonomy).
    - Highlight gaps or missing disclosures and provide recommendations for completeness.
    """),
    expected_output=dedent("""
   - Provide a structured report with clear sections: qualitative narrative, KPIs, forward-looking targets, and financial reconciliation.
   - Reference CSRD articles, ESRS standards, and sector-specific guidance as needed.
   - Ensure the output is actionable, audit-ready, and compliant with regulatory submission requirements.
    """),
    knowledge=knowledge_base,
    search_knowledge=True,
    tools=_tools,
)
