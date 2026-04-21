"""
Exa research tools: market analyzer and trend tracker research via Exa API
"""

import os
from textwrap import dedent
from openai import OpenAI


def _exa_client() -> OpenAI:
    """Create an Exa client at call time so the API key is always read from the live environment."""
    api_key = os.getenv("EXA_API_KEY")
    if not api_key:
        raise ValueError("EXA_API_KEY is not set in the environment")
    return OpenAI(base_url="https://api.exa.ai", api_key=api_key)


def exa_market_analyzer_research(location: str) -> str:
    """Research the residential real estate market for a given location. Returns raw JSON string from Exa."""
    completion = _exa_client().chat.completions.create(
        model="exa-research",
        messages=[
            {
                "role": "user",
                "content": dedent(f"""
                Research the residential real estate market in {location}.

                Return findings as a JSON object with the fields below. Always include explicit numbers and ranges.
                Break down values into categories whenever possible.
                If no reliable data is found, include the field with value null (do not invent values).

                The JSON must include:

                - location: string (city, country)
                - average_price_sqm: string (overall average €/sqm, include ranges)
                - existing_avg_sqm: string (average €/sqm for existing properties)
                - new_build_avg_sqm: string (average €/sqm for new-build properties)
                - median_house_sqm: string (median €/sqm for houses, include ranges if possible)
                - recent_trends: string (summarize last 12–24 months, % changes, quarterly growth)
                - rents:
                    • per_sqm_month_avg: string (average monthly rent €/sqm)
                    • central_per_sqm_month_range: string (€/sqm/month in central districts)
                    • outer_per_sqm_month_range: string (€/sqm/month in outer districts)
                    • gross_yield_percent_range: string (% gross yield range)
                    • short_term_uplift_percent_range: string (% uplift range for short-term rentals)
                - market_drivers: array of strings (4–6 key factors: demand, demographics, supply, infrastructure, regulations)
                - risks: array of strings (2–4 key risks: oversupply, affordability, regulations, macro/geopolitical)
                - summary: string (3–5 sentence professional executive overview)
                - sources: array of strings (3–5 credible URLs)
                - report: string (full written market report, at least 3–5 paragraphs)

                Important:
                1. Always prefer sources that split data by type (existing vs new-build, central vs outer).
                2. Include explicit €/sqm values and percentages.
                3. Use local currency codes.
                4. Do not include financing or mortgage conditions.
                """),
            }
        ],
        stream=False,
    )
    return completion.choices[0].message.content or ""


def exa_trend_tracker_research(location: str, timeframe: str = "2025–2026") -> str:
    """Research real estate market outlook for a location over a timeframe. Returns raw JSON string from Exa."""
    completion = _exa_client().chat.completions.create(
        model="exa-research",
        messages=[
            {
                "role": "user",
                "content": dedent(f"""
                Research the real estate market outlook for {location} over {timeframe}.

                Return your findings as a single JSON object with these fields:
                - location: string (the city/region being analyzed)
                - as_of: string (latest date reference mentioned, e.g. "Q3 2025" or "September 2025")
                - trend_horizon: string (the forecast period, e.g. "2025–2026", "next 12 months")
                - price_forecast_percent_range: string (expected % change in residential property prices, e.g. "-1% to +2%")
                - rent_forecast_percent_range: string (expected % change in residential rents, e.g. "+3% to +6%")
                - demand_drivers: array of strings (factors supporting growth)
                - risks: array of strings (factors that could push downside)
                - outlook: string (short narrative, 2–3 sentences)
                - scenarios: object with base_case, optimistic_case, pessimistic_case (strings)
                - sources: array of strings (3–5 credible URLs)
                - report: string (full written report)

                Important:
                1. Always include explicit percentages.
                2. Keep all values inside the JSON object.
                3. If data is missing, include the field with value "N/A".
                4. Only include real estate fundamentals; do not mention financing, mortgages, or interest rates.
                """),
            }
        ],
        stream=False,
    )
    return completion.choices[0].message.content or ""
