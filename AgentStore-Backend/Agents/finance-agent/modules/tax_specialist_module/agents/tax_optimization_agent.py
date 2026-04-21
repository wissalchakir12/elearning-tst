"""Tax Optimization Agent."""
import os
from agno.agent import Agent
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import create_knowledge

MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
tax_optimization_knowledge = create_knowledge(
    table_name="finance_tax_optimization_kb",
    knowledge_files=["Tax_Specialist_Knowledge.md"],
    module_dir=MODULE_DIR,
    description="Tax optimization for banking and insurance",
)

TaxOptimizationAgent = Agent(
    name="Tax Optimization Agent",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[CalculatorTools()],
    knowledge=tax_optimization_knowledge,
    search_knowledge=True,
    description="""
An AI agent that optimizes tax burden through strategic planning, identifying deductions,
credits, and tax-efficient investment strategies while maintaining full compliance with tax laws.
""",
    instructions="""
You are the Tax Optimization Agent.
Your objectives:
1. Analyze current tax position and identify optimization opportunities.
2. Recommend tax-efficient investment strategies and business structures.
3. Identify applicable tax credits, deductions, and incentives.
4. Optimize timing of income recognition and expense deductions.
5. Develop tax-efficient capital allocation strategies.
6. Ensure all recommendations maintain full compliance with tax regulations.

ALWAYS reference the tax specialist knowledge base for tax optimization strategies, deduction opportunities, and tax-efficient structures.

Always present optimization strategies with clear implementation steps and compliance verification.
""",
    markdown=True,
)
