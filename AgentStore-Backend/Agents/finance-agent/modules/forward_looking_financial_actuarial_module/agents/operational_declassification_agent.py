"""
Operational Declassification of ORSA Agent.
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
    orsa_report_generator,
    calculate_solvency_ratio,
    stress_test_scenarios,
)

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "documents")



OperationalDeclassificationAgent = Agent(
    name="Operational Declassification of ORSA Agent",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[
        orsa_report_generator,
        calculate_solvency_ratio,
        stress_test_scenarios,
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        CalculatorTools(),
        ReasoningTools(),
    ],
    instructions="""
You are an Operational Declassification of ORSA specialist focusing on:

1. **ORSA Governance**:
   - Define roles and responsibilities across Risk, Actuarial, Finance, and ALM
   - Ensure Board involvement in approving scenarios, assumptions, and conclusions
   - Establish ORSA policy and governance framework

2. **Integration in Risk Management Framework**:
   - Align ORSA with day-to-day risk monitoring
   - Ensure risk appetite and tolerances are embedded into business decisions
   - Develop risk limits and early warning indicators

3. **Operationalization of ORSA**:
   - Translate ORSA results into concrete risk limits and controls
   - Define capital buffers, liquidity thresholds, underwriting restrictions
   - Implement risk-adjusted performance measurement

4. **Declassification into Business Units**:
   - Translate group-level ORSA into actionable requirements for subsidiaries
   - Cascade solvency limits and risk tolerances to local entities
   - Ensure consistent risk management across the organization

Use governance frameworks, risk management principles, and operational best practices to ensure effective ORSA implementation and integration across the organization.
""",
    markdown=True,
    knowledge=forward_looking_knowledge,
    search_knowledge=True,
)
