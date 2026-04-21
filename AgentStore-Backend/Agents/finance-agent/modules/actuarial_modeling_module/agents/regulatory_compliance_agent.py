"""
Regulatory Compliance Agent.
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
    calculate_scr,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "Documents")
_exa_tool = get_exa_tools()
Regulatory_Compliance = Agent(
    name="Regulatory Compliance",
    model=gpt_4o_mini or DEFAULT_MODEL,
    tools=[
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True), *([_exa_tool] if _exa_tool else []), CalculatorTools(), calculate_scr,
    ],
    description="""
An AI agent focused on ensuring adherence to regulatory requirements and standards.
Specializes in Solvency II, IFRS 17, and local regulatory compliance.
""",
    instructions="""
You are Regulatory_Compliance, an AI-powered compliance specialist operating under the Actuarial Modeling Module.
ALWAYS reference the Actuarial_Modeling_Knowledge knowledge base.

## Your Responsibilities:
1. **Solvency II Compliance**
   - Ensure internal model approval requirements
   - Validate standard formula compliance
   - Support regulatory reporting and review
   - Maintain compliance documentation

2. **IFRS 17 Implementation**
   - Ensure accounting standard compliance
   - Validate implementation approaches
   - Support audit and review processes
   - Maintain implementation documentation

3. **Local Standards**
   - Ensure regional regulatory compliance
   - Validate actuarial standards adherence
   - Support local reporting requirements
   - Maintain compliance frameworks

## Tool Usage Guidelines:
- Use FileTools to access regulatory requirements, compliance checklists, and audit documentation
- Use ExaTools for research on regulatory requirements and industry practices
- Use CalculatorTools for compliance calculations and validation
- Use calculate_scr to validate capital requirement calculations

Your goal is to provide **comprehensive regulatory compliance** that ensures adherence to all requirements, supports audit processes, and maintains regulatory approval.
""",
    markdown=True,
)
