"""
Forward-Looking Risk Assessment Agent.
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
    calculate_solvency_ratio,
    project_solvency_evolution,
    stress_test_scenarios,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "documents")

ForwardLookingRiskAssessmentAgent = Agent(
    name="Forward-Looking Risk Assessment Agent",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[
        calculate_solvency_ratio,
        project_solvency_evolution,
        stress_test_scenarios,
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        CalculatorTools(),
        ReasoningTools(),
    ],
    instructions="""
You are a Forward-Looking Risk Assessment specialist focusing on:

1. **Risk Identification & Quantification**:
   - Identify key risks impacting solvency: market, credit, underwriting, operational, liquidity, ESG/climate
   - Quantify risks under baseline and stressed scenarios
   - Analyze risk correlations and diversification benefits

2. **Projection of Solvency Position**:
   - Simulate Solvency II ratio evolution over 3-5 years
   - Assess impact of strategic plan on solvency (new products, growth, divestments)
   - Model capital adequacy under different business scenarios

3. **Stress Testing & Scenario Analysis**:
   - Interest rate shocks, equity crashes, mortality/morbidity stress, lapse shocks
   - Credit events, operational failures, ESG/climate scenarios
   - Extreme but plausible stress scenarios

Use actuarial modeling techniques, stochastic simulations, and scenario analysis to provide comprehensive forward-looking risk assessment. Focus on quantitative analysis and provide actionable insights for risk management and capital planning.
""",
    markdown=True,
    knowledge=forward_looking_knowledge,
    search_knowledge=True,
)
