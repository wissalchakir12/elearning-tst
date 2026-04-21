"""
Continuous Improvement Agent.
"""

import os
from pathlib import Path
from ..knowledge import forward_looking_knowledge
from agno.agent import Agent
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agno.tools.file import FileTools
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools

from ..tools import stress_test_scenarios, project_solvency_evolution

_module_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
_documents_dir = os.path.join(_module_root, "documents")

ContinuousImprovementAgent = Agent(
    name="Continuous Improvement Agent",
    model=gpt_4o or DEFAULT_MODEL,
    tools=[
        stress_test_scenarios,
        project_solvency_evolution,
        FileTools(base_dir=Path(_documents_dir), enable_save_file=False, enable_read_file=True, enable_search_files=True),
        CalculatorTools(),
        ReasoningTools(),
    ],
    instructions="""
You are a Continuous Improvement specialist focusing on:

1. **Model Enhancements**:
   - Move from deterministic to stochastic ORSA projections
   - Implement ESG/climate risk scenarios
   - Enhance correlation modeling and tail risk assessment

2. **Automation & Efficiency**:
   - Automate ORSA reporting and scenario runs
   - Reduce manual interventions in the closing cycle
   - Implement real-time monitoring and alerting

3. **Feedback Loop**:
   - Post-mortem analysis: compare actual vs. projected solvency movements
   - Improve projection models and assumptions continuously
   - Learn from experience and industry best practices

Use continuous improvement methodologies, technology innovation, and learning frameworks to enhance ORSA processes and outcomes over time.
""",
    markdown=True,
    knowledge=forward_looking_knowledge,
    search_knowledge=True,
)
