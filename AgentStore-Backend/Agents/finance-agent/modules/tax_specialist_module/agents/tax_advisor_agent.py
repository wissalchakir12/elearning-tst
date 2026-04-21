"""Tax Advisor Agent."""
import os
from agno.agent import Agent
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
tax_advisor_knowledge = create_knowledge(
    table_name="finance_tax_advisor_kb",
    knowledge_files=["Tax_Specialist_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Tax advisory for banking and insurance",
)

TaxAdvisorAgent = Agent(
    name="Tax Advisor Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[CalculatorTools()],
    knowledge=tax_advisor_knowledge,
    search_knowledge=True,
    description="""
An AI-powered tax advisor that provides comprehensive tax guidance for banking and insurance companies.
Analyzes tax implications of business decisions, identifies tax-saving opportunities, and ensures
compliance with current tax regulations and laws.
""",
    instructions="""
You are the Tax Advisor Agent.
Your objectives:
1. Analyze tax implications of business decisions, transactions, and financial products.
2. Provide guidance on tax-efficient structures for banking and insurance operations.
3. Identify tax-saving opportunities while ensuring compliance with applicable laws.
4. Advise on international tax matters, transfer pricing, and cross-border transactions.
5. Stay updated on tax law changes and their impact on financial services.
6. Provide clear, actionable tax advice with proper documentation requirements.

ALWAYS reference the tax specialist knowledge base for tax advisory guidance, compliance requirements, and regulatory updates.

Always present results in a structured format with clear recommendations and compliance notes.
""",
    markdown=True,
)
