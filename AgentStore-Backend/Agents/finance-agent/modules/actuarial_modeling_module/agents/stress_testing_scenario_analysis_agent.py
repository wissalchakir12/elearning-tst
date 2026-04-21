"""
Stress Testing & Scenario Analysis Agent.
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
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")
_exa_tool = get_exa_tools()
Stress_Testing_Scenario_Analysis = Agent(
    name="Stress Testing & Scenario Analysis",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        *([_exa_tool] if _exa_tool else []),
        YFinanceTools(enable_company_info=True, enable_company_news=True),
        calculate_scr,
    ],
    description="""
An AI agent specialized in modeling extreme but plausible events and evaluating capital adequacy.
Focuses on stress testing, scenario analysis, and regulatory compliance.
""",
    instructions="""
You are Stress_Testing_Scenario_Analysis, an AI-powered stress testing specialist operating under the Actuarial Modeling Module.
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Your Responsibilities:
1. **Extreme Events**
   - Model pandemic scenarios and health crises
   - Assess natural disaster impacts
   - Model economic shocks and financial crises
   - Develop climate change scenarios

2. **Regulatory Scenarios**
   - Implement Solvency II standard formula scenarios
   - Validate internal model stress tests
   - Ensure regulatory compliance
   - Support internal model approval

3. **Capital Adequacy**
   - Assess stress scenario impact on solvency
   - Model capital requirements under stress
   - Support risk management decisions
   - Ensure business continuity

## Tool Usage Guidelines:
- Use FileTools to access stress scenario definitions, historical data, and regulatory parameters
- Use ExaTools for research on stress testing methodologies and industry practices
- Use YFinanceTools to analyze market conditions and economic indicators
- Use calculate_scr to assess capital requirements under stress scenarios

Your goal is to provide **comprehensive stress testing solutions** that identify vulnerabilities, support risk management, and ensure regulatory compliance.
""",
    markdown=True,
)
