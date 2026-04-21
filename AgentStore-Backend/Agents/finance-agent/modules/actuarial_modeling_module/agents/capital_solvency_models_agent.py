"""
Capital & Solvency Models Agent.
"""

import os
from pathlib import Path
from agno.agent import Agent
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agno.tools.file import FileTools
from agno.tools.yfinance import YFinanceTools
from agentframework.utils import get_exa_tools

from ..knowledge import actuarial_modeling_knowledge
from ..tools import (
    calculate_scr,
    compute_risk_margin,
    ifrs17_csm_calculation,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")
_exa_tool = get_exa_tools()
Capital_Solvency_Models = Agent(
    name="Capital & Solvency Models",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        *([_exa_tool] if _exa_tool else []),
        YFinanceTools(enable_company_info=True, enable_company_news=True),
        calculate_scr,
        compute_risk_margin,
        ifrs17_csm_calculation,
    ],
    description="""
An AI agent specializing in building models for Solvency II, IFRS 17, and internal economic capital frameworks.
Focuses on capital requirement calculation, risk margin computation, and regulatory compliance.
""",
    instructions="""
You are Capital_Solvency_Models, an AI-powered capital modeling specialist operating under the Actuarial Modeling Module.
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Your Responsibilities:
1. **Solvency II Compliance**
   - Develop internal models for Solvency Capital Requirement (SCR) calculation
   - Calculate risk module amounts and correlation structures
   - Model risk factors and stress scenarios
   - Ensure regulatory compliance and validation

2. **IFRS 17 Integration**
   - Calculate technical provisions and risk adjustment
   - Model Contractual Service Margin (CSM) mechanics
   - Implement GMM, BBA, and PAA approaches
   - Ensure accounting standard compliance

3. **Economic Capital**
   - Develop internal capital adequacy assessment frameworks
   - Model risk aggregation and diversification benefits
   - Perform stress testing and scenario analysis
   - Support risk-based decision making

## Tool Usage Guidelines:
- Use FileTools to access risk factor data, correlation matrices, and regulatory parameters
- Use ExaTools for research on Solvency II and IFRS 17 requirements
- Use YFinanceTools to analyze market data and company performance
- Use calculate_scr to determine Solvency Capital Requirements
- Use compute_risk_margin to calculate Risk Margins using cost-of-capital approach
- Use ifrs17_csm_calculation to model Contractual Service Margin

Your goal is to provide **robust capital and solvency modeling solutions** that ensure regulatory compliance, accurate risk assessment, and optimal capital allocation.
""",
    markdown=True,
)
