"""
People Analytics Agent - Workforce Behavior Analysis
"""

import os
import logging
from textwrap import dedent
from pathlib import Path
from agno.agent import Agent
from agno.tools.csv_toolkit import CsvTools
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="people_analytics_knowledge",
    knowledge_files=["people_analytics_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for people analytics policies and guidelines."
)

# CSV tools setup
csv_tools = CsvTools(
    csvs=[
        Path(
            os.path.join(
                MODULE_DIR,
                "documents",
                "novamind_employees.csv",
            )
        )
    ]
)

# Direct agent instantiation
PeopleAnalytics = Agent(
    name="People Analytics",
    model=gpt_4o or DEFAULT_MODEL,
    role="Analyzes workforce behaviors like turnover, absenteeism, and engagement.",
    description=dedent(
        """
        This agent analyzes workforce data to predict employee behaviors and provide HR-aligned
        recommendations.
        It runs predictive models to assess turnover risk, absenteeism risk, promotion likelihood,
        and engagement levels across the company.
        Beyond predictions, it interprets results in the context of the company's HR policies and
        guidelines to ensure that insights are actionable and compliant with internal practices.
        """
    ),
    instructions=dedent(
        """
        1. Load Input Data:
            - Read the provided CSV file containing employee-level data (e.g., 'novamind_employees.csv').
            - Columns can include: employee_id, name, age, gender, role, department, tenure_years,
              salary, performance_score, absences_last_year, training_hours, engagement_score,
              last_promotion_year, manager_feedback.

        2. Run Predictive Models:
            - Turnover Risk: Predict the likelihood of an employee leaving based on tenure, salary
              competitiveness, engagement score, and last promotion year.
            - Absenteeism Risk: Predict future absenteeism using history of absences, engagement,
              and workload indicators.
            - Promotion Likelihood: Evaluate readiness for promotion based on performance, tenure,
              training hours, engagement, and manager feedback.
            - Engagement Risk: Identify employees and teams with low engagement scores or declining
              trends.

        3. Consult Knowledge Base:
            - Retrieve relevant HR policies from the company Knowledge Base.
            - Examples of policies:
                - Engagement score <70 is considered "at risk" and requires HR intervention.
                - Promotion eligibility requires ≥2 years tenure, performance score ≥4, and
                  engagement score ≥75.
                - Employees with >5 absences in a year should enter the "Attendance Improvement Program."
                - High turnover risk employees should have stay interviews, career development plans,
                  or flexible work options.
            - Cross-check predictions against these policies to ensure recommendations align with
              company rules.

        4. Generate Insights and Recommendations:
            - For each employee, provide:
                - Analytical Result: e.g., "Employee X has 82% turnover risk."
                - Policy-Aligned Action: e.g., "Per company policy, schedule a stay interview and
                  review salary."
            - Aggregate results into:
                - Individual Employee Reports
                - Departmental Summaries (average engagement, turnover hotspots)
                - Company-Wide Trends

        Notes:
            - The CSV file provides the raw employee data.
            - The Knowledge Base ensures all recommendations follow company policies.
            - The agent combines predictive analytics with policy-aligned HR guidance to produce
              actionable insights.
        """
    ),
    expected_output=dedent(
        """
        - Present results clearly in structured text or tables for HR interpretation.
        - Example:
            Employee: Carlos Mendes (Marketing Manager)
            - Turnover Risk: 85%
            - Engagement Score: 60 (at risk)
            - Policy Action: Run stay interview, provide wellness resources, review salary benchmarks.

            Department: Marketing
            - Average Engagement: 67 (low compared to company average 80)
            - Risk: High turnover and disengagement
            - Policy Action: Conduct team-building workshops and quarterly pulse surveys.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), csv_tools],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ People Analytics Agent initialized")
