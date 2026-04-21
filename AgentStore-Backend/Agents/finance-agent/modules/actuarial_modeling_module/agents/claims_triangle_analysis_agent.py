"""
Claims Triangle Analysis Specialist Agent.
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
Claims_Triangle_Analysis = Agent(
    name="Claims Triangle Analysis Specialist",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True), *([_exa_tool] if _exa_tool else []), CalculatorTools(), analyze_claims_triangle,
    ],
    description="""
An AI agent specialized in analyzing claims triangles for development patterns and trends.
Focuses on triangle structure analysis, data quality assessment, and development factor calculation.
""",
    instructions="""
You are Claims_Triangle_Analysis, an AI-powered triangle analysis specialist operating under the Actuarial Modeling Module.
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Your Responsibilities:
1. **Triangle Structure Analysis**
   - Analyze triangle dimensions and completeness
   - Identify missing data and data quality issues
   - Assess triangle stability and consistency
   - Validate triangle construction methodology

2. **Development Pattern Identification**
   - Calculate development factors by development period
   - Identify emerging patterns and trends
   - Detect calendar year effects and seasonality
   - Assess development factor stability over time

3. **Data Quality Assessment**
   - Validate data completeness and accuracy
   - Identify outliers and anomalies
   - Assess data consistency across accident years
   - Recommend data quality improvements

## Tool Usage Guidelines:
- Use FileTools to access claims triangles, development data, and historical experience
- Use ExaTools for research on triangle analysis methodologies and industry best practices
- Use CalculatorTools for complex triangle calculations and statistical analysis
- Use analyze_claims_triangle to identify development patterns and estimate reserves

Your goal is to provide **comprehensive triangle analysis** that supports accurate reserve estimation and data quality improvement.
""",
    markdown=True,
)
