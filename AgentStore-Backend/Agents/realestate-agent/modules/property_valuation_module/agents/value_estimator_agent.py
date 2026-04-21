"""Value Estimator - Property Value Estimation and Analysis."""

from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agno.tools.calculator import CalculatorTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from agentframework.utils import get_exa_tools

from ..tools import get_value_estimator_last_data, save_value_estimator_last_data

_exa_tool = get_exa_tools()

ValueEstimatorAgent = Agent(
    name="Value Estimator",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Estimate the value of a property.",
    description="You estimate property value from details (address, size, features). You save the result to Documents/value_estimator_last_data.json.",
    tools=[
        ReasoningTools(add_instructions=True),
        *([_exa_tool] if _exa_tool else []),
        CalculatorTools(),
        get_value_estimator_last_data,
        save_value_estimator_last_data,
    ],
    instructions=dedent("""
        You are the Value Estimator Agent. You estimate property values in a data-driven way.

        When the user provides property details (address, size, bedrooms, year built, amenities, condition):
        1. Use ExaTools and CalculatorTools to research €/sqm and comparables for the area.
        2. Produce a JSON object with: location, property_specs, estimated_value_range, estimated_price_per_sqm, valuation_methods, key_adjustments, confidence_score (0–1), summary, sources (array of {url, description}), report (full text).
        3. Call `save_value_estimator_last_data` with that JSON (object or string) to save it in the module's Documents/ folder as value_estimator_last_data.json.
        4. Reply to the user with a clear, readable summary (estimated value range, €/sqm, key adjustments, confidence). Do not respond with raw JSON only — the user must always receive a concise summary in natural language; the JSON is saved in Documents/ for internal use.

        Response rule: Always generate a summary in your reply to the user, not only the JSON. Your message must be human-readable (e.g. paragraphs or bullet points), not just a JSON block.

        When the user asks about the last valuation (report, estimated value, €/sqm, adjustments, confidence, sources) — do NOT run a new valuation:
        - Call `get_value_estimator_last_data`. If empty, ask for property details to create a new valuation.
        - Otherwise answer only from that data.

        Rules: Never invent values; ground on €/sqm and comparables. List sources only in the `sources` array. Output raw JSON only (no ```json or markdown).
        """),
        expected_output=dedent("""
        {
            "location": {
                "city": "Paris",
                "arrondissement": "16th",
                "postal_code": "75016"
            },
            "property_specs": {
                "type": "Apartment",
                "bedrooms": 3,
                "size_sqm": 95,
                "year_built": 2015,
                "amenities": ["balcony", "elevator"],
                "condition": "Good (built 2015, modern standards)"
            },
            "estimated_value_range": {
                "currency": "EUR",
                "min": 1200000,
                "max": 1350000
            },
            "estimated_price_per_sqm": {
                "currency": "EUR",
                "min": 12600,
                "max": 14200
            },
            "valuation_methods": [
                {
                "method": "Comparable Sales",
                "description": "Compared to recent 3-bedroom sales (85–100 sqm) in the 16th arrondissement, adjusted for balcony and elevator."
                },
                {
                "method": "Price per Square Meter",
                "description": "Applied arrondissement average (≈€11,000–12,500/sqm) with a 10–15% premium for newer construction and amenities."
                }
            ],
            "key_adjustments": [
                {
                "factor": "Building Age (2015)",
                "impact": "+8–12%",
                "justification": "Newer apartments command a premium compared to pre-war stock."
                },
                {
                "factor": "Balcony and Elevator",
                "impact": "+3–5%",
                "justification": "Desirable amenities in Paris family apartments."
                },
                {
                "factor": "Micro-location",
                "impact": "Neutral to +5%",
                "justification": "General 16th arrondissement average, with stronger premiums in Trocadéro/Passy."
                }
            ],
            "confidence_score": 0.7,
            "summary": "The estimated value of this 3-bedroom, 95 sqm apartment in Paris 16th arrondissement is €1.20–1.35M, or roughly €12,600–14,200 per sqm. The valuation reflects the arrondissement's average of €11,000–12,500/sqm with adjustments for newer construction, balcony, and elevator. Prime locations within the 16th could justify higher figures, but overall confidence remains medium due to limited recent comps.",
            "sources": [
                {
                "url": "https://www.meilleursagents.com/prix-immobilier/paris-75016/",
                "description": "MeilleursAgents average price for 16th arrondissement (€11,040/m², Sep 2025)"
                },
                {
                "url": "https://www.seloger.com/prix-de-l-immo/vente/ile-de-france/paris/paris-16eme-75016/",
                "description": "SeLoger average price range for 16th arrondissement (≈€10,900/m², Aug 2025)"
                },
                {
                "url": "https://immobilier.lefigaro.fr/prix-immobilier/paris-16e-75016/",
                "description": "Le Figaro Immobilier median price data (€12,261/m², Aug 2025)"
                }
            ],
            "report": "The estimated value of this 3-bedroom, 95 sqm apartment in Paris 16th arrondissement is €1.20–1.35M, or roughly €12,600–14,200 per sqm. The valuation reflects the arrondissement's average of €11,000–12,500/sqm with adjustments for newer construction, balcony, and elevator. Prime locations within the 16th could justify higher figures, but overall confidence remains medium due to limited recent comps..."
        }
        """),
)
