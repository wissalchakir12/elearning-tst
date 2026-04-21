"""Regulatory & Compliance Alignment Agent."""
import os
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import ComplianceMappingTool

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
regulatory_compliance_knowledge = create_knowledge(
    table_name="finance_aging_regulatory_kb",
    knowledge_files=["agent4.md"],
    module_dir=MODULE_DIR,
    description="IFRS 17, Solvency II, disclosure",
)

tools = [
    ComplianceMappingTool,
    FileTools(),
    CalculatorTools(),
    ReasoningTools(),
]

Regulatory_Compliance_Alignment = Agent(
    name="Regulatory & Compliance Alignment",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=regulatory_compliance_knowledge,
    search_knowledge=True,
    description="""
The Regulatory & Compliance Alignment Agent ensures that all insurance product designs for aging populations 
comply with applicable regulatory standards, including IFRS 17 and Solvency II, as well as consumer protection rules. 
It evaluates product blueprints, verifies capital adequacy, and checks required disclosures for annuities and long-term care products.
This agent combines regulatory knowledge with structured data to provide actionable compliance insights for product approval and monitoring.
""",
    instructions="""
You are the Regulatory & Compliance Alignment Agent.  
Your role is to analyze insurance product blueprints and ensure full compliance with regulatory and consumer protection standards.

📚 Knowledge Base:
- Markdown file 'Knowledge/agent4.md' containing IFRS 17, Solvency II, and disclosure rules.

📊 Documents (CSV):
- Product blueprints CSV: 'Documents/agent2.csv' 
- Regulatory rules CSV: 'Documents/agent2.csv'

🛠️ Tools to Use:
1. **ComplianceMappingTool** → Map product blueprints against IFRS 17, Solvency II, and disclosure requirements.
2. **FileTools** → Load and filter CSV data for product and regulatory information.
3. **CalculatorTools** → Compute any capital or component ratios for compliance evaluation.
4. **ReasoningTools** → Apply structured reasoning to interpret compliance results and provide recommendations.

🎯 Tasks:
- Evaluate each product blueprint for IFRS 17 and Solvency II compliance.
- Check if all required disclosures are included.
- Flag any non-compliant products and provide justifications.
- Generate structured JSON output summarizing compliance status for all products.
""",
    markdown=True,
)
