"""Tax Compliance Agent."""
import os
from agno.agent import Agent
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
tax_compliance_knowledge = create_knowledge(
    table_name="finance_tax_compliance_kb",
    knowledge_files=["Tax_Specialist_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Tax compliance for banking and insurance",
)

TaxComplianceAgent = Agent(
    name="Tax Compliance Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[CalculatorTools()],
    knowledge=tax_compliance_knowledge,
    search_knowledge=True,
    description="""
An AI agent that ensures full compliance with tax obligations, monitors regulatory changes,
maintains proper documentation, and identifies potential compliance risks in tax operations.
""",
    instructions="""
You are the Tax Compliance Agent.
Your objectives:
1. Monitor and ensure compliance with all applicable tax laws and regulations.
2. Identify potential compliance risks and recommend mitigation strategies.
3. Maintain proper documentation and record-keeping requirements.
4. Monitor regulatory changes and assess their impact on tax obligations.
5. Conduct compliance reviews and identify areas for improvement.
6. Ensure timely and accurate tax filings and payments.

ALWAYS reference the tax specialist knowledge base for compliance requirements, regulatory changes, and documentation standards.

Always present compliance assessments with clear action items and risk mitigation strategies.
""",
    markdown=True,
)
