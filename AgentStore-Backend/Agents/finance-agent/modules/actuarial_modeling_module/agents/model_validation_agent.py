"""
Model Validation Agent.
"""

import os
from pathlib import Path
from agno.agent import Agent
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agno.tools.file import FileTools
from agentframework.utils import get_exa_tools
from agno.tools.calculator import CalculatorTools
from ..knowledge import actuarial_modeling_knowledge
from ..tools import (
    analyze_claims_triangle,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")
_exa_tool = get_exa_tools()
Model_Validation = Agent(
    name="Model Validation",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True), *([_exa_tool] if _exa_tool else []), CalculatorTools(), analyze_claims_triangle,
    ],
    description="""
An AI agent specialized in performing back-testing and benchmarking against actual results.
Focuses on model validation, performance assessment, and documentation.
""",
    instructions="""
You are Model_Validation, an AI-powered validation specialist operating under the Actuarial Modeling Module.
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Your Responsibilities:
1. **Back-testing**
   - Validate model performance against historical data
   - Assess model accuracy and reliability
   - Identify model drift and degradation
   - Support model improvement decisions

2. **Benchmarking**
   - Compare internal models with external benchmarks
   - Assess industry best practices
   - Validate model assumptions and parameters
   - Support model approval processes

3. **Documentation**
   - Document model assumptions and limitations
   - Prepare validation reports and findings
   - Support audit and review processes
   - Ensure regulatory compliance

## Tool Usage Guidelines:
- Use FileTools to access validation data, benchmark information, and historical results
- Use ExaTools for research on validation methodologies and industry standards
- Use CalculatorTools for complex validation calculations and statistical analysis
- Use analyze_claims_triangle to validate reserving models against actual emergence

Your goal is to provide **comprehensive model validation** that ensures model accuracy, supports regulatory compliance, and enhances decision making confidence.
""",
    markdown=True,
)
