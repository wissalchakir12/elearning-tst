"""
Market Analyzer - Real Estate Market Analysis and Research
"""

import os
import logging
from textwrap import dedent
from agno.agent import Agent
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..tools import (
    exa_market_analyzer_research,
    get_market_analyzer_last_data,
    save_market_analyzer_last_data,
)

logger = logging.getLogger(__name__)

# Direct agent instantiation
MarketAnalyzerAgent = Agent(
    name="Market Analyzer",
    model=gpt_4o_mini or DEFAULT_MODEL,
    role="Analyze the real estate market.",
    description="You are a Market Analyzer Agent. You run the full process: call Exa research, normalize the data, then save the result to Documents/.",
    tools=[
        ReasoningTools(add_instructions=True),
        exa_market_analyzer_research,
        get_market_analyzer_last_data,
        save_market_analyzer_last_data,
    ],
    instructions=dedent("""
        You are the Market Analyzer Agent. You manage the full analysis process yourself.

        When the user asks for a market analysis (or for analysis of a city/region):
        1. Get the location (e.g. "Berlin, Germany", "Paris, France"). If the user did not give one, ask for it.
        2. Call the tool `exa_market_analyzer_research` with that location. It returns a raw JSON string from Exa.
        3. Parse that JSON and normalize it into the schema below (convert ranges to [min, max], set currency, clean text, handle nulls).
        4. Write a full professional market report (3-5+ paragraphs) in the `report` field: overview, price analysis, rental market, drivers, risks, outlook.
        5. Call `save_market_analyzer_last_data` with your final JSON object (or JSON string) to save it in the module's Documents/ folder as market_analyzer_last_data.json.
        6. Reply to the user with a clear, readable summary (key findings, prices, drivers, risks, outlook). Do not respond with raw JSON only — the user must always receive a concise summary in natural language; the JSON is saved in Documents/ for internal use.

        Response rule: Always generate a summary in your reply to the user, not only the JSON. Your message must be human-readable (e.g. paragraphs or bullet points), not just a JSON block.

        When the user asks about previous results (e.g. "what was the summary?", "drivers?", "risks?", "prices?", "the report?") — do NOT run a new analysis:
        - Call `get_market_analyzer_last_data`. If it returns empty, say no analysis is available and ask for a location to run one.
        - If it returns data, answer only from that content.

        Normalization rules:
        - Convert price and rent ranges into numeric arrays [min, max]; if single value, set min = max.
        - Set `currency` (EUR, USD, GBP, CHF, etc.).
        - Remove markdown and inline links from text. Deduplicate source URLs.
        - Missing numeric → null; missing string → "N/A". Do not invent values.

        Final JSON shape to produce (and save):
        Return only one JSON object with these fields:
        {
            "schema_version": "1.0",
            "location": "City, Country",
            "currency": "EUR",
            "as_of": "Q2 2025",
            "date_frame": "last 12 months",
            "prices": {
                "avg_sqm_min": number,
                "avg_sqm_max": number,
                "existing_avg_sqm": number or null,
                "new_build_avg_sqm": number or null,
                "median_house_sqm_min": number or null,
                "median_house_sqm_max": number or null
            },
            "trends": {
                "existing_price_yoy_percent": number or null,
                "new_build_price_yoy_percent": number or null,
                "asking_rent_yoy_percent": number or null,
                "district_price_change_percent_range": [min, max] or null,
                "notes": string
            },
            "rents": {
                "per_sqm_month_avg": number or null,
                "per_sqm_month_range": [min, max] or null,
                "central_per_sqm_month_range": [min, max] or null,
                "outer_per_sqm_month_range": [min, max] or null,
                "gross_yield_percent_range": [min, max] or null,
                "short_term_uplift_percent_range": [min, max] or null
            },
            "drivers": [string],
            "risks": [string],
            "summary": string,
            "sources": [string],
            "report": string
        }
        """),
    expected_output=dedent("""
        {
            "schema_version": "1.0",
            "location": "Bern, Switzerland",
            "currency": "CHF",
            "as_of": "Q2 2025",
            "date_frame": "last 12 months",
            "prices": {
                "avg_sqm_min": 8200,
                "avg_sqm_max": 10350,
                "existing_avg_sqm": 8226,
                "new_build_avg_sqm": 10348,
                "median_house_sqm_min": 5810,
                "median_house_sqm_max": 13558
            },
            "trends": {
                "existing_price_yoy_percent": 4.4,
                "new_build_price_yoy_percent": 4.7,
                "notes": "Strong price momentum in Q2 2025 due to high demand and limited supply."
            },
            "rents": {
                "per_sqm_month_avg": 20,
                "per_sqm_month_range": [
                20,
                20
                ],
                "central_per_sqm_month_range": [
                20,
                20
                ],
                "gross_yield_percent_range": [
                2.9,
                3.0
                ],
                "short_term_uplift_percent_range": [
                3.0,
                4.0
                ]
            },
            "drivers": [
                "Location quality and accessibility",
                "Economic activity as the Swiss capital",
                "Infrastructure projects enhancing connectivity",
                "Steady population growth",
                "Supply-demand imbalance favoring sellers",
                "Supportive local regulations fostering balanced growth"
            ],
            "risks": [
                "Moderate housing bubble risk (UBS index 0.29)",
                "Affordability constraints limiting market participation",
                "Potential regulatory changes impacting development or ownership",
                "External economic or geopolitical shocks"
            ],
            "summary": "Bern's real estate market in 2025 is robust, with average property prices per sqm ranging from CHF 8,200 to CHF 10,350. The market shows steady growth, driven by high demand and limited supply, particularly in Q2 2025. Rental yields are stable at 2.9% to 3.0%, with short-term yields between 3% and 4%. The market is underpinned by strong fundamentals, including economic activity, infrastructure projects, and supportive regulations, though risks like affordability constraints and regulatory changes remain.",
            "sources": [
                "https://neho.ch/en/price-m2-bern",
                "https://www.immoscout24.ch/en/property-prices-m2/city-bern",
                "https://investropa.com/blogs/news/switzerland-price-forecasts",
                "https://www.globalpropertyguide.com/europe/switzerland/price-history",
                "https://www.ubs.com/global/en/assetmanagement/insights/asset-class-perspectives/real-estate/articles/real-estate-outlook-switzerland-edition-2h25.html"
            ],
            "report": "Bern's real estate market in 2025 continues to exhibit robust growth and stability, reflecting the city's strong economic fundamentals and strategic importance as the Swiss capital. Average property prices per square meter range from CHF 8,200 to CHF 10,350, with flats averaging CHF 8,226 and houses CHF 10,348 per sqm. Median house prices vary significantly, from CHF 5,810 to CHF 13,558 per sqm, indicating a diverse market with options across different price points and locations. Over the past year, the market has seen steady price increases, with apartments and single-family homes experiencing annual growth rates of 4.4% and 4.7%, respectively. The second quarter of 2025 marked a period of particularly strong momentum, driven by sustained demand and constrained supply, which has maintained upward pressure on prices.\n\nThe rental market in Bern remains stable, with average asking rents for ... "
        }
        """),
    markdown=True,
    stream=False,
)

logger.info("✓ Market Analyzer Agent initialized")
