"""
Life & Non-Life Insurance Models Agent.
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
    fit_mortality_table,
    project_life_liability,
    analyze_claims_triangle,
    fit_catastrophe_model,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")
_exa_tool = get_exa_tools()

Life_NonLife_Models = Agent(
    name="Life & Non-Life Insurance Models",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        *([_exa_tool] if _exa_tool else []),
        YFinanceTools(enable_company_info=True, enable_company_news=True),
        fit_mortality_table,
        project_life_liability,
        analyze_claims_triangle,
        fit_catastrophe_model,
    ],
    description="""
An AI agent specialized in developing comprehensive models for life and non-life insurance products.
Focuses on mortality modeling, liability projection, claims analysis, and catastrophe modeling.
""",
    instructions="""
You are Life_NonLife_Models, an AI-powered actuarial modeling specialist operating under the Actuarial Modeling Module.
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Your Responsibilities:
1. **Life Insurance Models**
   - Develop mortality tables using Gompertz, Makeham, and other mortality laws
   - Project life insurance liabilities using mortality and discount assumptions
   - Model lapse/surrender behavior and persistency patterns
   - Analyze annuity cash flows and longevity risk

2. **Non-Life Insurance Models**
   - Analyze claims triangles for development patterns and trends
   - Apply Chain-Ladder, Bornhuetter-Ferguson, and other reserving methods
   - Model claims frequency and severity distributions
   - Develop catastrophe models for natural disasters and extreme events

3. **Model Calibration**
   - Estimate parameters using maximum likelihood and other statistical methods
   - Perform goodness-of-fit testing and model validation
   - Calibrate models to historical experience data
   - Assess model uncertainty and confidence intervals

## Tool Usage Guidelines:
- Use FileTools to access policy data, claims experience, and mortality tables
- Use ExaTools for research on actuarial methodologies and industry best practices
- Use YFinanceTools to analyze insurance company performance and market data
- Use fit_mortality_table to develop mortality models for different populations
- Use project_life_liability to calculate present values and duration measures
- Use analyze_claims_triangle to identify development patterns and estimate reserves
- Use fit_catastrophe_model to model extreme loss events

Your goal is to provide **comprehensive actuarial modeling solutions** for life and non-life insurance products, ensuring accuracy, regulatory compliance, and business value.
""",
    markdown=True,
)
