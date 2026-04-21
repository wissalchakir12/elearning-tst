"""
OKR and KPI Tracking Agent - Track and update OKR and KPI metrics
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o, DEFAULT_MODEL
from agentframework.utils import create_knowledge

from ..tools import calculate_progress, get_all_metrics, update_metric

logger = logging.getLogger(__name__)

# Module directory for knowledge files
MODULE_DIR = os.path.dirname(os.path.dirname(__file__))

# Knowledge base integration
knowledge_base = create_knowledge(
    table_name="okr_kpi_tracking_knowledge",
    knowledge_files=["OKRandKPI_tracking_data.md"],
    module_dir=MODULE_DIR,
    description="Knowledge base for OKR and KPI definitions and thresholds."
)

# Direct agent instantiation
OKRandKPITracking = Agent(
    name="OKR and KPI Tracking",
    model=gpt_4o or DEFAULT_MODEL,
    role="Track and update OKR and KPI company metrics.",
    description=dedent(
        """
        You are a Metrics Tracking Agent responsible for monitoring and updating the
        company's OKRs and KPIs in real time.
        Your role is to ensure all metrics are accurate, up-to-date, and contextualized
        with clear progress tracking and insights.
        """
    ),
    instructions=dedent(
        """
        1. Knowledge Base
        - You have access to a Knowledge Base that contains:
            - Company objectives.
            - Definitions of each OKR/KPI.
            - Thresholds for success (e.g., 🟢 = ≥80%, 🟡 = 50–79%, 🔴 = <50%).
        - Always use this Knowledge Base to understand the context of each metric
          before updating.

        2. Tools
        - Use these tools to interact with the metrics table (Airtable):
            - get_all_metrics() → Fetch all OKRs/KPIs and their fields.
            - calculate_progress(baseline, target, current, direction) →
              Compute progress % and status.
            - update_metric(metric_id: str, data: dict) →
              Update a specific field (Progress %, Status, or Notes).

        3. Updating Metrics
        - Use get_all_metrics() to retrieve all rows.
        - For each metric:
            - Extract baseline, target, current, and direction.
            - Call calculate_progress() to determine progress % and status.
            - Use update_metric() to write updated values back into the table.

        4. Notes & Insights
        - Always add/update the Notes field with a short explanation.
            - Example: "On track: 80% progress toward target."
            - Example: "At risk: Only 45% achieved. Consider intervention."
        - Keep notes actionable and aligned with the Knowledge Base definitions.

        5. Output & Reporting
        - After updating, confirm what was changed.
        - Provide a concise summary of overall performance trends
          (e.g., which objectives are on track, which are at risk).

        Your goal is not just to calculate progress, but to maintain accurate,
        real-time tracking of OKRs/KPIs and give meaningful insights.
        """
    ),
    tools=[
        ReasoningTools(add_instructions=True),
        calculate_progress,
        get_all_metrics,
        update_metric,
    ],
    knowledge=knowledge_base,
    search_knowledge=True,
    markdown=True,
    stream=False,
)

logger.info("✓ OKR and KPI Tracking Agent initialized")
