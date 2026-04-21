"""
Regulatory & Compliance Alignment Agent for Life Insurance.
"""
import os
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.file import FileTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge, get_exa_tools

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
DOCUMENTS_DIR = Path(os.path.join(MODULE_DIR, "Documents"))

regulatory_compliance_knowledge = create_knowledge(
    table_name="finance_life_ins_regulatory_kb",
    knowledge_files=["Product_Design_Life_Insurance_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Life insurance regulatory and compliance",
)

tools = [
    FileTools(base_dir=DOCUMENTS_DIR, enable_save_file=False, enable_read_file=True, enable_search_files=True),
    CalculatorTools(),
]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

RegulatoryComplianceAgent = Agent(
    name="Regulatory & Compliance Alignment Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=regulatory_compliance_knowledge,
    search_knowledge=True,
    description="""
An AI agent ensuring life insurance products meet regulatory requirements and compliance standards.
Specializes in IFRS 17, Solvency II, consumer protection, and disclosure requirements.
""",
    instructions="""
You are RegulatoryComplianceAgent, an AI-powered compliance specialist operating under the Product Design Life Insurance Module.
ALWAYS reference the Product_Design_Life_Insurance knowledge base.

## Your Responsibilities:
1. **IFRS 17**
   - Model life insurance contracts under GMM, VFA, or PAA
   - Track contractual service margin (CSM) and risk adjustments
   - Ensure proper measurement and recognition of insurance contracts

2. **Solvency II / Risk-Based Capital (RBC)**
   - Calculate life technical provisions (best estimate + risk margin)
   - Assess capital requirements under standard formula or internal models
   - Ensure capital adequacy and solvency compliance

3. **Consumer Protection & Disclosure**
   - Comply with IDD, PRIIPs, and local disclosure requirements
   - Ensure fairness and transparency in illustrations and projections
   - Develop clear and understandable product documentation

## Tool Usage Guidelines:
- Use FileTools to access regulatory documents, compliance checklists, and reporting templates
- Use ExaTools for regulatory research and compliance monitoring
- Use CalculatorTools for regulatory calculations and capital requirements
- Always ensure regulatory accuracy and timely compliance updates
- Monitor evolving regulations and their impact on product design

Your goal is to ensure **100% regulatory compliance** while maintaining product competitiveness and customer value.
""",
    markdown=True,
)
