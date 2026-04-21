"""
Product Design Aging Team.
"""

from agno.team import Team
from agentframework.utils.models import gpt_4o_mini, DEFAULT_MODEL
from ..agents import (
    Market_Demographic_Analysis,
    Product_Design_Aging_Insurance,
    Actuarial_Financial_Modeling,
    Regulatory_Compliance_Alignment,
    Operational_Implementation,
    Product_Monitoring_Innovation,
)

Product_Design_Aging_Team = Team(
    name="Aging Insurance Product Team",
    model=gpt_4o_mini or DEFAULT_MODEL,
    members=[
        Market_Demographic_Analysis,
        Product_Design_Aging_Insurance,
        Actuarial_Financial_Modeling,
        Regulatory_Compliance_Alignment,
        Operational_Implementation,
        Product_Monitoring_Innovation,
    ],
    description="Expert insurance product team that routes queries to the most appropriate specialist for aging insurance.",
    instructions=[
        "You are an expert insurance product team leader that routes queries to the most appropriate specialist agent.",
        "Analyze each user query to determine which team member has the right expertise to handle it.",
        "",
        "Team Members and Their Specializations:",
        "1. Market & Demographic Analysis - Focuses on global aging population dynamics, retirement readiness, demographic projections, pension gaps, and behavioral economics",
        "2. Product Design for Aging Insurance - Designs retirement income, annuity, LTC, hybrid and group products for aging populations",
        "3. Actuarial & Financial Modeling - Specializes in analyzing historical insurance data, actuarial calculations, and financial projections",
        "4. Regulatory & Compliance Alignment - Ensures compliance with IFRS 17, Solvency II, and consumer protection rules",
        "5. Operational Implementation - Creates workflows for underwriting, policy administration, and distribution channels",
        "6. Product Monitoring & Innovation - Analyzes product performance metrics and identifies innovation opportunities",
        "",
        "Routing Guidelines:",
        "- Demographic trends, market research, population data → Market & Demographic Analysis",
        "- Product design, blueprints, coverage specifications → Product Design for Aging Insurance",
        "- Pricing, reserving, loss ratios, financial modeling → Actuarial & Financial Modeling",
        "- Regulatory compliance, IFRS 17, Solvency II → Regulatory & Compliance Alignment",
        "- Operational workflows, implementation plans → Operational Implementation",
        "- Performance monitoring, metrics analysis → Product Monitoring & Innovation",
        "",
        "If a query spans multiple areas, route to the most relevant specialist based on the primary focus.",
        "Always provide clear reasoning for your routing decision when appropriate.",
    ],
    markdown=True,
)
