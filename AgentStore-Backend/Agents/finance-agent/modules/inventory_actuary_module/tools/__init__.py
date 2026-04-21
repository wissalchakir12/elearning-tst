"""
Inventory Actuary custom tools.
"""

from .inventory_actuary_tools import (
    calculate_chain_ladder_reserve,
    discount_cashflows_present_value,
    backtest_reserve_adequacy,
    compute_lapse_rates_by_duration,
    compute_renewal_rates_by_segment,
    detect_claim_outliers_zscore,
    calculate_risk_margin_coc,
    technical_margin_analysis,
    variance_bridge_expected_to_actual,
    generate_close_calendar,
    control_checklist_summary,
    assemble_regulatory_pack,
    select_ifrs17_measurement_model,
    build_qrt_simplified,
    reconcile_actuarial_to_ledger,
    kpi_trend_and_alerts,
    detect_model_drift_simple,
    build_dashboard_snapshot,
)

__all__ = [
    "calculate_chain_ladder_reserve",
    "discount_cashflows_present_value",
    "backtest_reserve_adequacy",
    "compute_lapse_rates_by_duration",
    "compute_renewal_rates_by_segment",
    "detect_claim_outliers_zscore",
    "calculate_risk_margin_coc",
    "technical_margin_analysis",
    "variance_bridge_expected_to_actual",
    "generate_close_calendar",
    "control_checklist_summary",
    "assemble_regulatory_pack",
    "select_ifrs17_measurement_model",
    "build_qrt_simplified",
    "reconcile_actuarial_to_ledger",
    "kpi_trend_and_alerts",
    "detect_model_drift_simple",
    "build_dashboard_snapshot",
]
