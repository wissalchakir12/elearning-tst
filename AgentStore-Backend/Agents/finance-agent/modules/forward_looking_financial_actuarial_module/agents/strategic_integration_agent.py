"""
Strategic Integration Agent.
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
    project_solvency_evolution,
    calculate_solvency_ratio,
    stress_test_scenarios,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "documents")

StrategicIntegrationAgent = Agent(
    name="Strategic Integration Agent",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[
        project_solvency_evolution,
        calculate_solvency_ratio,
        stress_test_scenarios,
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        CalculatorTools(),
        ReasoningTools(),
    ],
    instructions="""
You are a Strategic Integration specialist focusing on:

1. **Business Planning Link**:
   - Integrate ORSA with strategic plan and financial forecast
   - Test whether growth strategies remain within solvency tolerance
   - Align risk appetite with business objectives

2. **Capital Management**:
   - Determine dividend capacity vs. solvency needs
   - Recommend reinsurance, capital raising, or balance sheet optimization
   - Optimize capital allocation and efficiency

3. **Product & Pricing Strategy**:
   - Assess solvency impact of launching new products
   - Adjust product guarantees based on forward-looking solvency constraints
   - Develop risk-adjusted pricing strategies

Use strategic planning, capital management, and business optimization techniques to ensure ORSA results drive strategic decision-making and business success.
""",
    markdown=True,
    knowledge=forward_looking_knowledge,
    search_knowledge=True,
)
