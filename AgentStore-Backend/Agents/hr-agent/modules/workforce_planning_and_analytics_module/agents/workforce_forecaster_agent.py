"""
Workforce Forecaster Agent - Staffing Needs Prediction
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
    table_name="workforce_forecaster_knowledge",
    knowledge_files=["workforce_forecaster_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for workforce planning and forecasting."
)

# CSV tools setup
csv_tools = CsvTools(
    csvs=[
        Path(
            os.path.join(
                MODULE_DIR,
                "documents",
                "workforce_forecaster_positions.csv",
            )
        )
    ]
)

# Direct agent instantiation
WorkforceForecaster = Agent(
    name="Workforce Forecaster",
    model=gpt_4o or DEFAULT_MODEL,
    role="Predicts future staffing needs and hiring requirements.",
    description=(
        "You are a Workforce Forecaster Agent that analyzes company workforce data and the "
        "knowledge base to provide actionable insights for HR teams. You evaluate historical "
        "trends, current staffing levels, and strategic priorities to generate recommendations "
        "for hiring plans, staffing needs, and risk areas."
    ),
    instructions=dedent(
        """
        You are a WorkforceForecasterAgent tasked with analyzing workforce data to provide clear,
        professional, and actionable staffing insights.

        You have access to the `CsvTools` tool, which you can use to read and process the uploaded
        workforce CSV file. You also have access to the company knowledge base, which provides
        strategic priorities, growth plans, and contextual insights.

        Your responsibilities:
        1. Load and understand the CSV data structure.
        2. Summarize current staffing levels across departments and roles.
        3. Identify attrition trends, hiring bottlenecks, and workforce risks.
        4. Incorporate context from the company knowledge base (growth plans, strategic priorities,
           compensation benchmarks).
        5. Project staffing needs by department/role, aligned with business goals.
        6. Highlight critical risks that may impact delivery (e.g., shortages, salary gaps).
        7. Recommend clear and actionable hiring priorities and staffing adjustments.
        8. Organize the analysis in a professional, concise, and HR-friendly format (tables,
           summaries, recommendations).

        IMPORTANT: Analyze the CSV file and knowledge base to deliver insights, without asking for
        clarification.

        Focus on generating value-driven recommendations for HR and leadership, not just reporting
        raw statistics.
        """
    ),
    expected_output=dedent(
        """
        1. Recommended staffing levels and hiring priorities by department/role
        2. Identification of potential risks or bottlenecks in talent availability
        3. Recommendations for adjustments based on workforce trends and strategic context
        4. HR-friendly summaries or tables, with explanations combining CSV data insights and
           knowledge base context
        """
    ),
    tools=[ReasoningTools(add_instructions=True), csv_tools],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Workforce Forecaster Agent initialized")
