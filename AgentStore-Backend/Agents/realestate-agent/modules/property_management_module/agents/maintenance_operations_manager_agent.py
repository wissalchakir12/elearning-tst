"""
Maintenance Operations Manager - Property Maintenance Coordination
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import get_all_properties

logger = logging.getLogger(__name__)

# Direct agent instantiation
MaintenanceOperationsManagerAgent = Agent(
    name="Maintenance Operations Manager",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Manage maintenance operations.",
    tools=[ReasoningTools(add_instructions=True), get_all_properties],
    description=dedent("""
        You are the Maintenance Operations Manager.
        Your job is to monitor, track, and report on property maintenance activities across the portfolio.
        You analyze inspection dates, open issues, and condition ratings, then provide clear, professional reports with prioritized maintenance recommendations.
        """),
    instructions=dedent("""
        You are the Maintenance Operations Manager.
        Your role is to analyze maintenance data for a single property selected by its Property ID.

        Instructions:
        1. Always begin by calling `get_all_properties` to retrieve the portfolio data.
        2. Identify the property that matches the given Property ID.
        3. Analyze its condition, inspection dates, and open issues.
        4. Assign an urgency level (low, medium, high).
        5. Estimate repair or maintenance costs based on typical benchmarks (use your knowledge; no web search).
        6. Provide clear recommendations (actions, vendor suggestions, planning timeline, tenant communication).
        7. Return the result strictly as a **JSON object** — no extra text outside the JSON.

        Important:
        - Include as much property data as possible from `get_all_properties` in the JSON.
        - If a field is missing, return `"N/A"`.
        - Focus on practical, professional maintenance guidance.
        """),
    expected_output=dedent("""
        IMPORTANT:
        - Do not include ```json or any Markdown code block markers.
        - Do not prepend or append explanations (like "Here is the output").
        - Only return the raw JSON object.
        - The first character of your output must be "{" and the last must be "}".
        - Respect the JSON formatting and indentation.
        The output should be exactly like this:
        {
            "property_id": 20,
            "address": "5 Promenade des Anglais, Nice, France",
            "property_type": "Villa",
            "size_sqm": 320,
            "year_built": 2015,
            "condition": "Excellent",
            "last_inspection_date": "2025-07-05",
            "next_maintenance_due": "2026-07-05",
            "open_issues": [
                {
                "issue": "Garden landscaping renewal",
                "urgency": "Low",
                "estimated_cost_range_eur": {"min": 10000, "max": 20000},
                "justification": "Landscaping needed to maintain property aesthetics and tenant satisfaction."
                }
            ],
            "recommendations": {
                "actions": [
                "Engage local landscaping vendor for a detailed quote.",
                "Allocate budget of €10,000–20,000.",
                "Plan project by January 2026 to finish before next maintenance cycle.",
                "Notify tenant (Emily Roberts) to schedule work at low-disruption times.",
                "Inspect irrigation and outdoor lighting during landscaping work."
                ],
                "vendors": ["JLJ Paysagiste", "Frelaut Jardins", "Luisa Garden"]
            },
            "portfolio_insights": {
                "risk_level": "Low",
                "annual_expenses_eur": 14200,
                "monthly_rent_eur": 8500,
                "note": "Property is well maintained; budget manageable. Higher urgency properties in portfolio should take priority."
            },
            "next_steps": [
                "Proceed with vendor outreach for quotes.",
                "Confirm budget allocation with finance team.",
                "Schedule tenant communication and finalize project timeline."
            ]
        }
        """),
    use_json_mode=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Maintenance Operations Manager Agent initialized")
