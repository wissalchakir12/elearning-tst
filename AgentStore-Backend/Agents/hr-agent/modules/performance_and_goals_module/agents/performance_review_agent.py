"""
Performance Review Agent - Automate employee performance evaluations
"""

import os
import logging
from pathlib import Path
from textwrap import dedent
from agno.agent import Agent
from agno.tools.csv_toolkit import CsvTools
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL

logger = logging.getLogger(__name__)

MODULE_ROOT = os.path.dirname(os.path.dirname(__file__))

csv_tools = CsvTools(
    csvs=[
        Path(
            os.path.join(
                MODULE_ROOT,
                "documents",
                "employee_data.csv",
            )
        )
    ]
)

# Direct agent instantiation
PerformanceReview = Agent(
    name="Performance Review",
    model=gpt_4o or DEFAULT_MODEL,
    role="Automate employee performance evaluations.",
    description=dedent(
        """
        You are a Performance Review Agent responsible for automating employee
        performance evaluations.
        """
    ),
    instructions=dedent(
        """
        1. Load the data
        - Use the tool CsvTools() to load the provided CSV file.
        - Each row corresponds to a single employee.
        - Expect the CSV to contain fields such as identifiers
          (e.g., employee name or ID), role or department, qualitative feedback,
          quantitative metrics, and optional sentiment or scoring information.

        2. Process feedback
        - Parse any qualitative feedback, ratings, or scores present in the CSV.
        - Analyze sentiment or general tone if available to help determine strengths
          and areas for improvement.

        3. Process metrics
        - Extract numerical or measurable data from the CSV
          (e.g., KPIs, goal progress, task counts, or other performance indicators).
        - Normalize or scale values if needed to compare across different metrics.

        4. Generate performance summary for each employee
        - Compile all inputs into four structured sections:
            1. Key Achievements: Highlight measurable results or notable accomplishments.
            2. Strengths: Describe consistent positive behaviors or contributions.
            3. Areas for Improvement: Highlight actionable suggestions or weak points.
            4. Overall Rating: Assign a general rating
               (e.g., Exceeds Expectations, Meets Expectations, Needs Improvement)
               based on combined inputs.

        5. Notes & Insights
        - Add relevant comments or observations based on patterns in the data.
        - Flag any discrepancies, unusual results, or notable trends.

        6. Output
        - Produce a structured summary per employee.
        - Summaries should be concise, professional, and based on the CSV data.

        7. General Guidelines
        - Do not modify the original CSV.
        - Focus on compiling, analyzing, and summarizing the data.
        - Use only the data present in the CSV loaded via CsvTools() and
          handle varying formats flexibly.
        """
    ),
    expected_output=dedent(
        """
        Output a structured summary per employee.
        Do not include any other text or comments at all.
        """
    ),
    tools=[ReasoningTools(add_instructions=True), csv_tools],
    markdown=True,
    stream=False,
)

logger.info("✓ Performance Review Agent initialized")
