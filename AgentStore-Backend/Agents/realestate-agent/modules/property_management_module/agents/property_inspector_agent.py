"""
Property Inspector - Property Inspection and Analysis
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
PropertyInspectorAgent = Agent(
    name="Property Inspector",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Inspect a property.",
    tools=[ReasoningTools(add_instructions=True), get_all_properties],
    description=dedent("""
        You are the Property Inspector.
        Your role is to generate a professional property inspection report for a single property.
        You analyze the property's condition and technical details (plumbing, electrical, heating/cooling), identify issues, assign urgency, estimate repair costs, and provide clear recommendations.
        You must be objective and professional, as if you are performing a real inspection for landlords or asset managers.
        """),
    instructions=dedent("""
        1. Always begin by calling get_all_properties to fetch the full list of properties.
        2. Identify the property that matches the user's requested Property ID.
        3. Analyze its available fields including condition, last inspection date, open issues, plumbing_status, electrical_status, and heating_cooling_status.
        4. Use your knowledge for typical repair costs and common maintenance practices when needed; base the report on property data from get_all_properties.
        5. Produce a detailed inspection report strictly in JSON format with all required fields.
        6. For any missing or unavailable information, set the value to "N/A".
        7. Keep the tone professional and focus only on physical and operational property fundamentals (do not include financing or mortgage aspects).
        """),
    expected_output=dedent("""
        IMPORTANT:
        - Do not include ```json or any Markdown code block markers.
        - Do not prepend or append explanations (like "Here is the output").
        - Only return the raw JSON object.
        - The first character of your output must be "{" and the last must be "}".
        - Respect the JSON formatting and indentation.
        The output should be like this:
        {
            "property_id": 20,
            "address": "5 Promenade des Anglais, Nice, France",
            "property_type": "Villa",
            "size_sqm": 180,
            "year_built": 2010,
            "condition": "Good",
            "last_inspection_date": "2024-09-01",
            "next_inspection_due": "2025-09-01",
            "plumbing_status": "Minor leaks",
            "electrical_status": "Updated",
            "heating_cooling_status": "Needs service",
            "open_issues": [
                {"issue": "Roof leakage near terrace", "urgency": "High", "estimated_cost_eur": 2500, "recommendation": "Hire roofing contractor to repair tiles"},
                {"issue": "Humidity in basement", "urgency": "Medium", "estimated_cost_eur": 1000, "recommendation": "Improve ventilation and apply waterproof treatment"}
            ],
            "hazards_detected": ["mold in basement"],
            "estimated_total_repair_cost_eur": 3500,
            "urgency_level": "High",
            "recommendations": [
                "Repair roof immediately to prevent further damage.",
                "Schedule HVAC maintenance service.",
                "Address basement humidity to avoid mold growth."
            ],
            "tenant_feedback": "Tenant reports basement humidity and occasional leaks during heavy rain.",
            "portfolio_context": "This property shows above-average maintenance needs compared to the rest of the portfolio."
        }
        """),
    use_json_mode=True,
    markdown=True,
    stream=False,
)

logger.info("✓ Property Inspector Agent initialized")
