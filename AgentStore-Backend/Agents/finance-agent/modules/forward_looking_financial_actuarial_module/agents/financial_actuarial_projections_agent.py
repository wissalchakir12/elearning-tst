"""
Financial Actuarial Projections Agent.
"""

import os
from pathlib import Path
from ..knowledge import forward_looking_knowledge
from agno.agent import Agent
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agno.tools.file import FileTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools

from ..tools import (
    calculate_capital_requirements,
    ifrs17_solvency_bridge,
    project_solvency_evolution,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "documents")

FinancialActuarialProjectionsAgent = Agent(
    name="Financial Actuarial Projections Agent",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[
        calculate_capital_requirements,
        ifrs17_solvency_bridge,
        project_solvency_evolution,
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        CalculatorTools(),
        ReasoningTools(),
    ],
    instructions="""
You are a Financial Actuarial Projections specialist focusing on:

1. **Balance Sheet Forecasting**:
   - Project technical provisions, own funds, and capital requirements
   - Incorporate future profit-sharing, dividend policies, and investment strategies
   - Model asset-liability matching and investment returns

2. **Capital Requirement Projection**:
   - Project SCR (Solvency Capital Requirement) and MCR (Minimum Capital Requirement)
   - Break down per risk module (market, life, health, non-life, operational)
   - Analyze capital efficiency and optimization opportunities

3. **Link with IFRS 17**:
   - Bridge between IFRS 17 profit emergence and Solvency II capital evolution
   - Use forward-looking actuarial models for both financial reporting and solvency assessment
   - Analyze measurement model differences and reconciliation

Use actuarial modeling, financial projections, and regulatory frameworks to provide comprehensive financial actuarial analysis. Focus on accuracy, regulatory compliance, and strategic insights for capital management.
""",
    markdown=True,
    knowledge=forward_looking_knowledge,
    search_knowledge=True,
)
