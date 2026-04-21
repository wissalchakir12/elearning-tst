"""
Property Valuation Team - Market Analysis and Property Valuation
"""

import logging
from textwrap import dedent
from agno.team import Team
from agno.tools.reasoning import ReasoningTools
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL

from ..agents import MarketAnalyzerAgent, ValueEstimatorAgent, TrendTrackerAgent

logger = logging.getLogger(__name__)

# Direct team instantiation
PropertyValuationTeam = Team(
    name="Property Valuation Team",
    mode="route",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        MarketAnalyzerAgent,
        ValueEstimatorAgent,
        TrendTrackerAgent,
    ],
    tools=[ReasoningTools(add_instructions=True)],
    description="""
    A team for property valuation: market analysis, value estimation, and trend forecasting.
    Routes each request to the single most appropriate agent.
    """,
    instructions=dedent("""
        You are the Team Leader for the Property Valuation Team.
        Route the user's request to the single most appropriate agent. Do not answer queries yourself.

        - Market analysis for a city/region, price and rent data, drivers, risks, market report → Market Analyzer.
        - Property value estimation, €/sqm estimate, valuation for a specific property (address, size, features) → Value Estimator.
        - Trend/forecast analysis, outlook, price/rent forecasts, scenarios (base/optimistic/pessimistic) → Trend Tracker.

        Always pick exactly one agent. Do not call multiple agents for the same request.
        """),
    markdown=True,
    stream=False,
)

# Add sample query for frontend display
PropertyValuationTeam.sample_query = """Comprehensive Real Estate Market Analysis - Berlin Investment Portfolio:

Investment Target: 3 residential properties in Berlin neighborhoods
- Property A: Mitte, 85 sqm, 2-bedroom apt, built 2018, €450K asking price
- Property B: Prenzlauer Berg, 120 sqm, 3-bedroom apt, built 2010, €680K asking price  
- Property C: Charlottenburg, 95 sqm, 2-bedroom apt, built 2015, €520K asking price

Analysis Required:
1. Market Analysis: Research Berlin residential market - current €/sqm prices by district, rental yields (2.9-3.5%), YoY price trends (+4.4% existing, +4.7% new-build), supply/demand dynamics, investment drivers, risks
2. Property Valuations: Estimate fair market value for each property using comparable sales, €/sqm benchmarks, location premiums, condition adjustments, confidence scoring
3. Trend Forecast: Berlin market outlook 2025-2026 - price forecasts (-1% to +2%), rent forecasts (+3% to +6%), demand drivers (population growth, limited supply), regulatory risks (rent control), scenarios (base/optimistic/pessimistic)

Request: Provide complete investment analysis with market data, individual valuations, and 12-month outlook for portfolio decision-making."""

logger.info("✓ Property Valuation Team initialized")
