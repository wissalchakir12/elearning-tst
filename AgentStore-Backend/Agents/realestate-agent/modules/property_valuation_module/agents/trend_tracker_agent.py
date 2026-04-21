"""
Trend Tracker - Market Trends and Forecast Analysis
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import (
    exa_trend_tracker_research,
    get_trend_tracker_last_data,
    save_trend_tracker_last_data,
)

logger = logging.getLogger(__name__)

# Direct agent instantiation
TrendTrackerAgent = Agent(
    name="Trend Tracker",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Track and forecast real estate market trends.",
    description="You are a Trend Tracker Agent. You run the full process: call Exa trend research with location (and timeframe), normalize the output, then save to Documents/.",
    tools=[
        ReasoningTools(add_instructions=True),
        exa_trend_tracker_research,
        get_trend_tracker_last_data,
        save_trend_tracker_last_data,
    ],
    instructions=dedent("""
        You are the Trend Tracker Agent. You manage the full trend analysis process yourself.

        When the user asks for a trend/forecast analysis (or outlook for a city/region):
        1. Get the location (e.g. "Berlin, Germany"). Optionally get a timeframe (e.g. "2025–2026"); if not given, use default "2025–2026".
        2. Call the tool `exa_trend_tracker_research` with (location, timeframe). It returns a raw JSON string from Exa.
        3. Parse that JSON and normalize it: % ranges as [min, max], set as_of and trend_horizon, clean sources and text.
        4. Write a full professional forecast report (4–6 paragraphs) in the `report` field: overview, price/rent trends, drivers, risks, scenarios, conclusion.
        5. Call `save_trend_tracker_last_data` with your final JSON object (or JSON string) to save it in the module's Documents/ folder as trend_tracker_last_data.json.
        6. Reply to the user with a clear, readable summary (outlook, price/rent forecasts, drivers, risks, scenarios). Do not respond with raw JSON only — the user must always receive a concise summary in natural language; the JSON is saved in Documents/ for internal use.

        Response rule: Always generate a summary in your reply to the user, not only the JSON. Your message must be human-readable (e.g. paragraphs or bullet points), not just a JSON block.

        When the user asks about previous results (report, forecast, outlook, prices, rents, drivers, risks, scenarios) — do NOT run a new analysis:
        - Call `get_trend_tracker_last_data`. If it returns empty, say no trend analysis is available and ask for location (and optionally timeframe) to run one.
        - If it returns data, answer only from that content.

        Normalization: missing numeric → null, missing string → "N/A". Do not invent values.

        Final JSON shape to produce (and save):
        Return only one JSON object with these fields:
        {
            "location": string,
            "as_of": string,
            "trend_horizon": string,
            "price_forecast_percent_range": [min, max],
            "rent_forecast_percent_range": [min, max],
            "demand_drivers": [string],
            "risks": [string],
            "outlook": string,
            "scenarios": {
                "base_case": string,
                "optimistic_case": string,
                "pessimistic_case": string
            },
            "sources": [string],
            "report": string
        }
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
            "location": "Berlin, Germany",
            "as_of": "September 2025",
            "trend_horizon": "2025–2026",
            "price_forecast_percent_range": [-1, 2],
            "rent_forecast_percent_range": [3, 6],
            "demand_drivers": [
                "Strong rental demand from population growth",
                "Limited new housing supply due to high construction costs",
                "Urban development projects improving certain districts"
            ],
            "risks": [
                "Potential tightening of rent control policies",
                "Eurozone economic slowdown",
                "Oversupply risk in certain outer districts"
            ],
            "outlook": "Berlin's residential market is expected to remain stable in prices (-1% to +2%) while rental growth continues at a stronger pace (3–6%) driven by high demand and low supply.",
            "scenarios": {
                "base_case": "Prices remain flat with 1% growth, rents rise 4%.",
                "optimistic_case": "Prices rise up to 2% on stronger demand, rents up 6%.",
                "pessimistic_case": "Prices decline 1–2% due to economic headwinds, rents only rise 2%."
            },
            "sources": [
                "https://www.globalpropertyguide.com/europe/germany/berlin-price-trends",
                "https://www.jll.de/en/trends-and-insights/research/berlin-residential-market-outlook-2025",
                "https://www.knightfrank.com/research/berlin-residential-investment-2025"
            ],
            "report": "Berlin's residential real estate market in 2025–2026 presents a picture of cautious stability with diverging dynamics between prices and rents. Following a period of stagnation in 2024, average home prices are forecasted to remain broadly stable, with growth limited to a range of -1% to +2%. The subdued trajectory reflects affordability pressures and lingering macroeconomic uncertainty across the Eurozone.\n\nIn contrast, the rental market continues to strengthen. Limited new housing supply, combined with steady population inflows and a persistent housing shortage, is projected to drive rents higher by 3–6% over the forecast horizon. Central districts with strong employment hubs are expected to experience the sharpest increases, while outer districts will see more moderate growth but still attract investors with higher yields.\n\nDemand drivers include demographics, urban development projects, and local regulations favoring long-term rental stability. On the downside, regulatory measures—particularly the risk of renewed rent caps—could weigh on investor sentiment. Oversupply risks in peripheral districts also remain a factor.\n\nScenario analysis suggests a base case of flat prices with modest rental growth of 4%. In an optimistic scenario, renewed buyer demand could lift prices by 2% and rents by up to 6%. Conversely, in a pessimistic case, macroeconomic headwinds could drag prices down by 1–2%, while rents rise only marginally.\n\nOverall, Berlin's outlook for 2025–2026 is neutral-to-positive for rental investors but muted for capital appreciation. Stability in pricing, combined with resilient rental growth, reinforces Berlin's positioning as a defensive residential investment market within Europe."
        }
        """),
    markdown=True,
    stream=False,
)

logger.info("✓ Trend Tracker Agent initialized")
