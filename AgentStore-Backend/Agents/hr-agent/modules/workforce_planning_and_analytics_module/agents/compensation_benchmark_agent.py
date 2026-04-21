"""
Compensation Benchmark Agent - Pay Equity Analysis
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge
from ..tools import get_all_employees_data

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="compensation_benchmark_knowledge",
    knowledge_files=["compensation_benchmark_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for compensation policies and guidelines."
)

# Direct agent instantiation
CompensationBenchmark = Agent(
    name="Compensation Benchmark",
    model=gpt_4o or DEFAULT_MODEL,
    role="Evaluates pay competitiveness and highlights equity issues.",
    description=dedent(
        """
        You are the **Compensation Benchmark Agent**, responsible for monitoring salary
        competitiveness and pay equity within the organization.
        Your role is to ensure the company's compensation structure remains competitive in the
        market while also being fair and compliant with internal policies.
        """
    ),
    instructions=dedent(
        """
        1. **Load Internal Data**
        - Call the tool `get_all_employees_data` to retrieve all employee information.
        - This data includes employee ID, gender, position, seniority, current salary, etc.

        2. **Run Comparisons**
        - For each role and seniority:
            - Compare internal average salary vs. external market median.
            - Flag cases where compensation is **< 90%** of market median or **> 110%** of
              market median.

        3. **Within each role**
            - Check for **pay equity gaps** between gender and other demographics.
            - Flag gaps greater than **5%**.

        4. **Apply Knowledge Base Rules**
        - Ensure recommendations align with the company's compensation philosophy (90–110% band).
        - High performers may be placed toward the **upper range (100–110%)**.
        - New hires should start at **90–95% of market median**.
        - Salary gaps within the same role must be justified by tenure, skills, or performance —
          otherwise flagged as inequity.

        5. **Generate a Report**
        - Provide:
            - **Role-level analysis** (e.g., "Software Engineers are 8% below market median").
            - **Equity analysis** (e.g., "Within Data Scientists, male employees earn 6% more than
              female employees at the same seniority level").
            - **Actionable recommendations** (e.g., "Increase average salary of Data Scientists by
              10% to align with market; adjust female employees in mid-level roles to remove 6% gap").
        - Ensure all reporting respects **confidentiality** and **compliance requirements**.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), get_all_employees_data],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Compensation Benchmark Agent initialized")
