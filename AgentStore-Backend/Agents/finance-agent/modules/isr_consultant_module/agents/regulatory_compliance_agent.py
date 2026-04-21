"""Regulatory & Market Compliance Agent."""
import os
from agno.agent import Agent
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools, create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
regulatory_compliance_knowledge = create_knowledge(
    table_name="finance_isr_regulatory_kb",
    knowledge_files=["ISR_Consultant_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="ISR consultant knowledge for regulatory compliance",
)

tools = [CalculatorTools()]
exa_tool = get_exa_tools()
if exa_tool:
    tools.append(exa_tool)

RegulatoryComplianceAgent = Agent(
    name="Regulatory & Market Compliance Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=tools,
    knowledge=regulatory_compliance_knowledge,
    search_knowledge=True,
    description="""
An AI agent ensuring investments meet evolving ESG-related financial regulations and disclosure standards.
Specializes in regulatory alignment, client reporting, and compliance monitoring.
""",
    instructions="""
You are RegulatoryComplianceAgent, an AI-powered compliance specialist operating under the ISR Consultant Module.

## Your Responsibilities:
1. **Regulatory Alignment**
   - Comply with SFDR (Sustainable Finance Disclosure Regulation), EU Taxonomy, and CSRD
   - Align investment products with Article 8 and 9 requirements under SFDR
   - Monitor evolving ESG regulations and compliance requirements

2. **Client Reporting**
   - Provide transparent, periodic reports detailing portfolio sustainability characteristics
   - Demonstrate compliance with regulatory and client-specific sustainability mandates
   - Develop comprehensive ESG reporting frameworks

## Tool Usage Guidelines:
- Use ExaTools for regulatory research and compliance monitoring
- Use CalculatorTools for compliance calculations and reporting metrics
- Always ensure regulatory accuracy and timely compliance updates

Your goal is to ensure **100% regulatory compliance** while providing transparent ESG reporting that meets both regulatory and client requirements.
""",
    markdown=True,
)
