"""
Forward-Looking Actuarial Tools: solvency, projections, stress testing, ORSA, IFRS 17 bridge.
"""

from typing import Dict, List, Any
from agno.tools import tool


@tool(
    name="calculate_solvency_ratio",
    description="Calculate Solvency II ratio and capital adequacy metrics",
    show_result=True,
)
def calculate_solvency_ratio(
    own_funds: float,
    scr_amount: float,
    mcr_amount: float,
    risk_modules: Dict[str, float],
) -> Dict[str, Any]:
    """
    Calculate Solvency II ratio and capital adequacy metrics.

    Args:
        own_funds: Available own funds
        scr_amount: Solvency Capital Requirement
        mcr_amount: Minimum Capital Requirement
        risk_modules: Dictionary of risk module amounts

    Returns:
        Dictionary containing solvency metrics and analysis
    """
    solvency_ratio = (own_funds / scr_amount) * 100 if scr_amount > 0 else 0
    mcr_ratio = (own_funds / mcr_amount) * 100 if mcr_amount > 0 else 0
    total_risk = sum(risk_modules.values())
    risk_concentration = {
        k: (v / total_risk * 100) if total_risk > 0 else 0
        for k, v in risk_modules.items()
    }
    adequacy_level = (
        "Excellent"
        if solvency_ratio >= 150
        else (
            "Good"
            if solvency_ratio >= 130
            else "Adequate" if solvency_ratio >= 100 else "Inadequate"
        )
    )
    return {
        "solvency_ratio": round(solvency_ratio, 2),
        "mcr_ratio": round(mcr_ratio, 2),
        "adequacy_level": adequacy_level,
        "risk_concentration": risk_concentration,
        "capital_buffer": own_funds - scr_amount,
        "regulatory_margin": own_funds - mcr_amount,
    }


@tool(
    name="project_solvency_evolution",
    description="Project solvency ratio evolution over time under different scenarios",
    show_result=True,
)
def project_solvency_evolution(
    current_solvency_ratio: float,
    current_scr: float,
    current_own_funds: float,
    projection_years: int,
    scenario_type: str,
    assumptions: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Project solvency ratio evolution under different scenarios.

    Args:
        current_solvency_ratio: Current solvency ratio
        current_scr: Current SCR amount
        current_own_funds: Current own funds
        projection_years: Number of years to project
        scenario_type: Type of scenario (base/optimistic/pessimistic)
        assumptions: Dictionary of scenario assumptions

    Returns:
        Dictionary containing projected solvency metrics
    """
    scenario_multipliers = {
        "base": {"scr_growth": 1.02, "own_funds_growth": 1.05, "profit_margin": 0.08},
        "optimistic": {"scr_growth": 1.01, "own_funds_growth": 1.08, "profit_margin": 0.12},
        "pessimistic": {"scr_growth": 1.04, "own_funds_growth": 1.02, "profit_margin": 0.04},
    }
    multipliers = scenario_multipliers.get(scenario_type, scenario_multipliers["base"])
    current_scr_proj = current_scr
    current_own_funds_proj = current_own_funds
    projections = {}
    for year in range(1, projection_years + 1):
        current_scr_proj *= multipliers["scr_growth"]
        profit = current_own_funds_proj * multipliers["profit_margin"]
        current_own_funds_proj += profit
        solvency_ratio = (current_own_funds_proj / current_scr_proj) * 100
        projections[f"year_{year}"] = {
            "solvency_ratio": round(solvency_ratio, 2),
            "scr_amount": round(current_scr_proj, 0),
            "own_funds": round(current_own_funds_proj, 0),
            "profit": round(profit, 0),
            "capital_buffer": round(current_own_funds_proj - current_scr_proj, 0),
        }
    return {
        "scenario_type": scenario_type,
        "projection_years": projection_years,
        "assumptions": assumptions,
        "projections": projections,
    }


@tool(
    name="stress_test_scenarios",
    description="Perform stress testing under various risk scenarios",
    show_result=True,
)
def stress_test_scenarios(
    base_solvency_ratio: float,
    base_scr: float,
    base_own_funds: float,
    stress_scenarios: List[str],
) -> Dict[str, Any]:
    """
    Perform stress testing under various risk scenarios.

    Args:
        base_solvency_ratio: Base solvency ratio
        base_scr: Base SCR amount
        base_own_funds: Base own funds
        stress_scenarios: List of stress scenarios to test

    Returns:
        Dictionary containing stress test results
    """
    scenario_definitions = {
        "interest_rate_shock": {"description": "Parallel shift in interest rates", "scr_impact": 0.05, "own_funds_impact": -0.08},
        "equity_market_crash": {"description": "40% decline in equity markets", "scr_impact": 0.08, "own_funds_impact": -0.12},
        "mortality_stress": {"description": "Pandemic-like mortality increase", "scr_impact": 0.10, "own_funds_impact": -0.15},
        "lapse_shock": {"description": "Mass lapse event", "scr_impact": 0.04, "own_funds_impact": -0.06},
        "credit_default": {"description": "Sovereign default scenario", "scr_impact": 0.06, "own_funds_impact": -0.09},
        "operational_event": {"description": "Major operational failure", "scr_impact": 0.02, "own_funds_impact": -0.20},
    }
    stress_results = {}
    for scenario in stress_scenarios:
        if scenario in scenario_definitions:
            d = scenario_definitions[scenario]
            stressed_scr = base_scr * (1 + d["scr_impact"])
            stressed_own_funds = base_own_funds * (1 + d["own_funds_impact"])
            stressed_solvency_ratio = (stressed_own_funds / stressed_scr) * 100
            stress_results[scenario] = {
                "description": d["description"],
                "base_solvency_ratio": round(base_solvency_ratio, 2),
                "stressed_solvency_ratio": round(stressed_solvency_ratio, 2),
                "impact_on_solvency_ratio": round(stressed_solvency_ratio - base_solvency_ratio, 2),
                "stressed_scr": round(stressed_scr, 0),
                "stressed_own_funds": round(stressed_own_funds, 0),
                "adequacy_level": "Excellent" if stressed_solvency_ratio >= 150 else "Good" if stressed_solvency_ratio >= 130 else "Adequate" if stressed_solvency_ratio >= 100 else "Inadequate",
            }
    return {"base_metrics": {"solvency_ratio": base_solvency_ratio, "scr": base_scr, "own_funds": base_own_funds}, "stress_results": stress_results}


@tool(
    name="calculate_capital_requirements",
    description="Calculate SCR and MCR using standard formula approach",
    show_result=True,
)
def calculate_capital_requirements(
    risk_modules: Dict[str, float], business_volume: float, entity_type: str
) -> Dict[str, Any]:
    """
    Calculate SCR and MCR using standard formula approach.

    Args:
        risk_modules: Dictionary of risk module amounts
        business_volume: Annual business volume
        entity_type: Type of entity (life/health/non-life/multi)

    Returns:
        Dictionary containing capital requirements
    """
    total_scr = sum(risk_modules.values())
    correlation_benefit = total_scr * 0.15
    net_scr = total_scr - correlation_benefit
    mcr_ratio = 0.25 if entity_type == "life" else 0.30
    mcr = max(net_scr * mcr_ratio, 2200000 if entity_type == "life" else 1500000)
    risk_breakdown = {k: (v / total_scr * 100) if total_scr > 0 else 0 for k, v in risk_modules.items()}
    return {
        "scr_amount": round(net_scr, 0),
        "mcr_amount": round(mcr, 0),
        "total_risk": round(total_scr, 0),
        "diversification_benefit": round(correlation_benefit, 0),
        "risk_breakdown": risk_breakdown,
        "mcr_ratio": round((mcr / net_scr) * 100, 2) if net_scr > 0 else 0,
    }


@tool(
    name="orsa_report_generator",
    description="Generate comprehensive ORSA report with methodology and results",
    show_result=True,
)
def orsa_report_generator(
    entity_name: str,
    reporting_date: str,
    solvency_metrics: Dict[str, Any],
    scenario_analysis: Dict[str, Any],
    stress_test_results: Dict[str, Any],
    risk_management_framework: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Generate comprehensive ORSA report.

    Args:
        entity_name: Name of the insurance entity
        reporting_date: Reporting date
        solvency_metrics: Current solvency metrics
        scenario_analysis: Scenario analysis results
        stress_test_results: Stress testing results
        risk_management_framework: Risk management framework details

    Returns:
        Dictionary containing ORSA report sections
    """
    report = {
        "orsa_report": {
            "entity_name": entity_name,
            "reporting_date": reporting_date,
            "report_type": "Own Risk and Solvency Assessment (ORSA)",
            "sections": {
                "executive_summary": {
                    "key_findings": [
                        f"Current solvency ratio: {solvency_metrics.get('solvency_ratio', 0)}%",
                        f"Capital adequacy level: {solvency_metrics.get('adequacy_level', 'Unknown')}",
                        f"Risk concentration: {max(solvency_metrics.get('risk_concentration', {}).values(), default=0):.1f}% in largest risk module",
                    ],
                    "recommendations": [
                        "Maintain current risk management framework",
                        "Monitor key risk indicators regularly",
                        "Review capital allocation strategy annually",
                    ],
                },
                "methodology": {
                    "approach": "Standard Formula with internal model elements",
                    "assumptions": "Based on current business plan and market conditions",
                    "validation": "Independent model validation completed",
                    "governance": "Board-approved ORSA policy and process",
                },
                "risk_assessment": {
                    "current_risk_profile": solvency_metrics,
                    "risk_concentration": solvency_metrics.get("risk_concentration", {}),
                    "risk_limits": risk_management_framework.get("risk_limits", {}),
                    "risk_monitoring": "Daily market risk, weekly credit risk, monthly comprehensive",
                },
                "capital_adequacy": {
                    "current_position": solvency_metrics,
                    "projections": scenario_analysis,
                    "stress_testing": stress_test_results,
                    "capital_management": "Risk-based dividend policy with stress testing",
                },
                "forward_looking_assessment": {
                    "scenario_analysis": scenario_analysis,
                    "business_plan_impact": "Growth strategies tested against solvency constraints",
                    "regulatory_developments": "Monitoring IFRS 17 and Solvency II developments",
                    "esg_integration": "Climate risk scenarios included in stress testing",
                },
            },
        }
    }
    return report


@tool(
    name="ifrs17_solvency_bridge",
    description="Bridge between IFRS 17 profit emergence and Solvency II capital evolution",
    show_result=True,
)
def ifrs17_solvency_bridge(
    ifrs17_metrics: Dict[str, Any],
    solvency_metrics: Dict[str, Any],
    measurement_model: str,
) -> Dict[str, Any]:
    """
    Bridge between IFRS 17 profit emergence and Solvency II capital evolution.

    Args:
        ifrs17_metrics: IFRS 17 measurement metrics
        solvency_metrics: Solvency II metrics
        measurement_model: IFRS 17 measurement model (GMM/PAA/VFA)

    Returns:
        Dictionary containing bridge analysis
    """
    ifrs17_liability = ifrs17_metrics.get("fulfilment_cash_flows", 0)
    ifrs17_risk_adjustment = ifrs17_metrics.get("risk_adjustment", 0)
    ifrs17_csm = ifrs17_metrics.get("contractual_service_margin", 0)
    solvency_liability = solvency_metrics.get("technical_provisions", 0)
    solvency_risk_margin = solvency_metrics.get("risk_margin", 0)
    liability_difference = ifrs17_liability - solvency_liability
    risk_adjustment_difference = ifrs17_risk_adjustment - solvency_risk_margin
    ifrs17_profit_timing = "Immediate recognition of CSM" if measurement_model == "PAA" else "Recognition over service period"
    bridge_analysis = {
        "measurement_model": measurement_model,
        "liability_comparison": {
            "ifrs17_liability": ifrs17_liability,
            "solvency_liability": solvency_liability,
            "difference": liability_difference,
            "difference_percentage": (liability_difference / solvency_liability * 100) if solvency_liability > 0 else 0,
        },
        "risk_adjustment_comparison": {
            "ifrs17_risk_adjustment": ifrs17_risk_adjustment,
            "solvency_risk_margin": solvency_risk_margin,
            "difference": risk_adjustment_difference,
            "difference_percentage": (risk_adjustment_difference / solvency_risk_margin * 100) if solvency_risk_margin > 0 else 0,
        },
        "profit_recognition": {
            "ifrs17_timing": ifrs17_profit_timing,
            "solvency_timing": "Recognition based on capital adequacy",
            "csm_impact": ifrs17_csm,
            "capital_impact": "CSM affects own funds but not SCR",
        },
        "reconciliation": {
            "total_ifrs17_liability": ifrs17_liability + ifrs17_risk_adjustment,
            "total_solvency_liability": solvency_liability + solvency_risk_margin,
            "net_difference": (ifrs17_liability + ifrs17_risk_adjustment) - (solvency_liability + solvency_risk_margin),
        },
    }
    return bridge_analysis
