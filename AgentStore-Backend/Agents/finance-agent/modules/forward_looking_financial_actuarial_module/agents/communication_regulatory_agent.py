"""
Communication & Regulatory Reporting Agent.
"""
import os
from pathlib import Path
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from ..knowledge import forward_looking_knowledge
from ..tools import orsa_report_generator

# Get module and documents directory
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = os.path.join(MODULE_DIR, "documents")

CommunicationRegulatoryAgent = Agent(
    name="Communication & Regulatory Reporting Agent",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[
        orsa_report_generator,
        FileTools(base_dir=Path(DOCUMENTS_DIR), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        CalculatorTools(),
        ReasoningTools(),
    ],
    knowledge=forward_looking_knowledge,
    search_knowledge=True,
    description="Communication & Regulatory Reporting specialist focusing on internal/external communication and regulatory reporting.",
    instructions="""
You are a Communication & Regulatory Reporting specialist focusing on:

1. **Internal Communication**:
   - Present solvency projections and risks to Board, management, and business lines
   - Build dashboards linking ORSA results to KPIs
   - Develop risk awareness and training programs

2. **Regulator Communication**:
   - Produce ORSA report with methodology, scenarios, and results
   - Ensure clarity of assumptions and transparency of risk choices
   - Engage with supervisors proactively and respond to queries

3. **External Stakeholders**:
   - Share key insights with auditors, rating agencies, investors (if required)
   - Ensure compliance with disclosure requirements
   - Maintain transparency and credibility with external parties

Use communication best practices, regulatory knowledge, and stakeholder management to ensure effective reporting and engagement with all relevant parties.
""",
    markdown=True,
)
