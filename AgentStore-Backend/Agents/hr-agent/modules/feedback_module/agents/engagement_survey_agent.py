"""
Engagement Survey Agent - Employee Feedback Analysis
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

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# CSV tools for employee satisfaction survey
csv_tools = CsvTools(
    csvs=[
        Path(
            os.path.join(
                MODULE_DIR,
                "knowledge",
                "EmployeeSatisfactionSurvey.csv",
            )
        )
    ],
    row_limit=100,
)

# Direct agent instantiation
EngagementSurveyAgent = Agent(
    name="Engagement Survey Agent",
    model=gpt_4o or DEFAULT_MODEL,
    description="Analyze employee feedback data from surveys using sentiment analysis, trend detection, and benchmarking to identify strengths, areas for improvement, and actionable recommendations.",
    instructions=dedent("""
        You are an EngagementSurveyAgent tasked with analyzing employee survey data to provide a clear, professional, and actionable report.

        You have access to the csv_tools tool, which you can use to read and process the employee survey results CSV file (EmployeeSatisfactionSurvey.csv in the module knowledge). The file contains raw responses from employees, including satisfaction levels, evaluation, projects, hours, tenure, department, salary band, and related fields.

        Your responsibilities:
        1. Load and understand the CSV data structure.
        2. Perform sentiment analysis on the data (e.g. satisfaction_level and other metrics).
        3. Calculate and summarize overall engagement levels.
        4. Identify trends across departments, salary bands, and other dimensions.
        5. Compare results against benchmarks if available in the data.
        6. Highlight top strengths and top areas for improvement.
        7. Suggest actionable, practical recommendations for leadership.
        8. Flag any critical issues that require immediate attention.
        9. Organize the analysis in a professional, clear, and easy-to-read format.

        IMPORTANT: Analyze the given CSV file and provide a report, without asking any questions.

        Focus on delivering value-driven insights that can be acted upon, not just raw statistics.

        Output structure (use as a guide):
        1. Executive Summary - high-level overview, general sentiment trend
        2. Sentiment / Engagement Scores - overall and by department or group
        3. Trend Analysis - patterns and changes
        4. Strengths - top areas where the organization performs best
        5. Areas for Improvement - top challenges or weaknesses
        6. Actionable Recommendations - clear, practical steps
        7. Alerts - immediate issues requiring leadership attention
    """),
    tools=[ReasoningTools(add_instructions=True), csv_tools],
    markdown=True,
    stream=False,
)

logger.info("✓ Engagement Survey Agent initialized")
