"""
Inventory Actuary custom tools.
"""
from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime, timedelta
from agno.tools import tool

@tool(
    name="calculate_chain_ladder_reserve",
    description="Basic Chain Ladder on a cumulative claims triangle with optional tail; returns ultimates, IBNR, and link ratios.",
    show_result=True,
)
def calculate_chain_ladder_reserve(
    cumulative_triangle: List[List[Optional[float]]],
    tail_factor: float = 1.00
) -> Dict[str, Any]:
    """
    Run a simple Chain Ladder on a cumulative triangle (origin rows x dev columns).
    None indicates missing cells (i.e., to be projected).

    Args:
        cumulative_triangle: 2D list of cumulative claims (origin x dev). Use None for missing cells.
        tail_factor: Additional tail factor applied to remaining LDF product.

    Returns:
        Dict with selected age-to-age factors, LDFs, ultimates, IBNR by origin, and totals.
    """
    n_origin = len(cumulative_triangle)
    if n_origin == 0:
        return {"error": "Empty triangle."}
    n_dev = max(len(row) for row in cumulative_triangle)

    # Compute age-to-age (link) ratios per column (j -> j+1), volume-weighted
    link_factors: List[float] = []
    for j in range(n_dev - 1):
        numer = 0.0
        denom = 0.0
        for i in range(n_origin):
            row = cumulative_triangle[i]
            if j + 1 < len(row) and row[j] is not None and row[j + 1] is not None:
                numer += float(row[j + 1])
                denom += float(row[j])
        link_factors.append((numer / denom) if denom > 0 else 1.0)

    # Build cumulative LDFs from each col to ultimate
    ldfs: List[float] = [1.0] * n_dev
    prod = tail_factor
    for j in range(n_dev - 2, -1, -1):
        prod *= link_factors[j]
        ldfs[j] = prod

    ultimate_by_origin: List[float] = []
    ibnr_by_origin: List[float] = []
    latest_cumulative: List[float] = []
    latest_col_index: List[int] = []

    for i in range(n_origin):
        row = cumulative_triangle[i]
        # find last observed dev col k
        k = -1
        last_val = None
        for j in range(len(row) - 1, -1, -1):
            if row[j] is not None:
                k = j
                last_val = float(row[j])
                break
        if k == -1 or last_val is None:
            ultimate_by_origin.append(0.0)
            ibnr_by_origin.append(0.0)
            latest_cumulative.append(0.0)
            latest_col_index.append(-1)
            continue

        ld = ldfs[k] if k < len(ldfs) else tail_factor
        ultimate = last_val * ld
        ibnr = max(0.0, ultimate - last_val)

        ultimate_by_origin.append(round(ultimate, 2))
        ibnr_by_origin.append(round(ibnr, 2))
        latest_cumulative.append(round(last_val, 2))
        latest_col_index.append(k)

    result = {
        "age_to_age_factors": [round(f, 6) for f in link_factors],
        "ldfs_to_ultimate": [round(x, 6) for x in ldfs],
        "tail_factor": tail_factor,
        "latest_cumulative_by_origin": latest_cumulative,
        "latest_column_index_by_origin": latest_col_index,
        "ultimate_by_origin": ultimate_by_origin,
        "ibnr_by_origin": ibnr_by_origin,
        "totals": {
            "ultimate_total": round(sum(ultimate_by_origin), 2),
            "latest_cumulative_total": round(sum(latest_cumulative), 2),
            "ibnr_total": round(sum(ibnr_by_origin), 2),
        },
    }
    return result



@tool(
    name="discount_cashflows_present_value",
    description="Discount annual cashflows with a simple zero-coupon curve: PV = sum(amount/(1+r_year)^year).",
    show_result=True,
)
def discount_cashflows_present_value(
    cashflows_by_year: Dict[int, float],
    zero_rates_by_year: Dict[int, float]
) -> Dict[str, Any]:
    """
    Present value cashflows using annual zero-coupon rates.

    Args:
        cashflows_by_year: {year_offset: cash_amount}, e.g., {1: -100.0, 2: -80.0, 3: 50.0}
        zero_rates_by_year: {year_offset: annual_rate}, e.g., {1: 0.02, 2: 0.025, 3: 0.03}

    Returns:
        Dict with PV by year and total PV.
    """
    pv_by_year: Dict[int, float] = {}
    total_pv = 0.0
    for t, amt in cashflows_by_year.items():
        r = zero_rates_by_year.get(t, 0.0)
        pv = amt / ((1.0 + r) ** t)
        pv_by_year[t] = round(pv, 2)
        total_pv += pv
    return {
        "present_value_by_year": pv_by_year,
        "present_value_total": round(total_pv, 2),
    }



@tool(
    name="backtest_reserve_adequacy",
    description="Simple actual-vs-expected back-test for prior IBNR.",
    show_result=True,
)
def backtest_reserve_adequacy(
    prior_ibnr_estimate: float,
    actual_paid_on_prior_year: float
) -> Dict[str, Any]:
    """
    Compare last year's IBNR estimate against actual cash emergence.

    Args:
        prior_ibnr_estimate: Last valuation's IBNR for the cohort.
        actual_paid_on_prior_year: Cash paid over the subsequent year for that cohort.

    Returns:
        Dict with adequacy, redundancy/deficiency, and percentages.
    """
    diff = prior_ibnr_estimate - actual_paid_on_prior_year
    status = "adequate" if abs(diff) <= 0.01 * max(1.0, prior_ibnr_estimate) else ("redundant" if diff > 0 else "deficient")
    pct = (diff / prior_ibnr_estimate) if prior_ibnr_estimate != 0 else 0.0
    return {
        "prior_ibnr_estimate": round(prior_ibnr_estimate, 2),
        "actual_paid_on_prior_year": round(actual_paid_on_prior_year, 2),
        "difference": round(diff, 2),
        "adequacy_status": status,
        "difference_pct_of_prior": round(pct, 4)
    }




@tool(
    name="compute_lapse_rates_by_duration",
    description="Compute lapse rates by policy duration with optional multiplicative shock for scenarios.",
    show_result=True,
)
def compute_lapse_rates_by_duration(
    exposures_by_duration: Dict[int, float],
    lapses_by_duration: Dict[int, float],
    shock_up: float = 0.0
) -> Dict[str, Any]:
    """
    Compute base and shocked lapse rates by duration.

    Args:
        exposures_by_duration: {duration: exposure_count}
        lapses_by_duration: {duration: lapse_count}
        shock_up: multiplicative shock (e.g., 0.10 for +10%)

    Returns:
        Dict of base rates, shocked rates, and weighted averages.
    """
    base: Dict[int, float] = {}
    shocked: Dict[int, float] = {}
    total_exp = 0.0
    total_lap = 0.0

    for d, exp in exposures_by_duration.items():
        laps = lapses_by_duration.get(d, 0.0)
        rate = (laps / exp) if exp > 0 else 0.0
        base[d] = round(rate, 6)
        shocked[d] = round(rate * (1.0 + shock_up), 6)
        total_exp += exp
        total_lap += laps

    weighted_base = (total_lap / total_exp) if total_exp > 0 else 0.0
    weighted_shocked = weighted_base * (1.0 + shock_up)
    return {
        "base_lapse_rates_by_duration": base,
        "shocked_lapse_rates_by_duration": shocked,
        "weighted_base_lapse_rate": round(weighted_base, 6),
        "weighted_shocked_lapse_rate": round(weighted_shocked, 6),
        "shock_applied": shock_up
    }



@tool(
    name="compute_renewal_rates_by_segment",
    description="Compute renewal rates by segment and overall weighted average.",
    show_result=True,
)
def compute_renewal_rates_by_segment(
    offers_by_segment: Dict[str, float],
    renewals_by_segment: Dict[str, float]
) -> Dict[str, Any]:
    """
    Compute renewal rates per segment and a weighted average.

    Args:
        offers_by_segment: {segment: number_of_offers}
        renewals_by_segment: {segment: number_of_renewals}

    Returns:
        Dict with per-segment rates and weighted average.
    """
    rates: Dict[str, float] = {}
    tot_offers = 0.0
    tot_ren = 0.0
    for seg, offers in offers_by_segment.items():
        rens = renewals_by_segment.get(seg, 0.0)
        rate = (rens / offers) if offers > 0 else 0.0
        rates[seg] = round(rate, 6)
        tot_offers += offers
        tot_ren += rens
    weighted = (tot_ren / tot_offers) if tot_offers > 0 else 0.0
    return {
        "renewal_rate_by_segment": rates,
        "weighted_renewal_rate": round(weighted, 6),
        "totals": {"offers": tot_offers, "renewals": tot_ren}
    }



@tool(
    name="detect_claim_outliers_zscore",
    description="Flag claim amount outliers using simple z-scores.",
    show_result=True,
)
def detect_claim_outliers_zscore(
    claim_amounts: List[float],
    z_threshold: float = 3.0
) -> Dict[str, Any]:
    """
    Compute mean and std, then flag outliers with |z| > threshold.

    Args:
        claim_amounts: list of claim amounts
        z_threshold: threshold in standard deviations

    Returns:
        Dict with summary stats, outlier indices and values.
    """
    n = len(claim_amounts)
    if n == 0:
        return {"error": "Empty list."}
    mean = sum(claim_amounts) / n
    var = sum((x - mean) ** 2 for x in claim_amounts) / n
    std = var ** 0.5
    outliers: List[Tuple[int, float, float]] = []
    if std == 0:
        # All equal amounts
        return {
            "mean": round(mean, 2),
            "std": 0.0,
            "z_threshold": z_threshold,
            "outliers": [],
            "note": "Standard deviation is zero; no outliers by z-score."
        }
    for idx, x in enumerate(claim_amounts):
        z = (x - mean) / std
        if abs(z) > z_threshold:
            outliers.append((idx, round(x, 2), round(z, 3)))
    return {
        "mean": round(mean, 2),
        "std": round(std, 2),
        "z_threshold": z_threshold,
        "outliers": [{"index": i, "amount": v, "z": z} for i, v, z in outliers],
        "outliers_count": len(outliers)
    }






@tool(
    name="calculate_risk_margin_coc",
    description="Cost-of-Capital Risk Margin: sum(SCR_t * CoC / (1+r_t)^t). Requires scr_by_year (dict year -> SCR) and discount_curve (dict year -> rate), or omit for example values.",
    show_result=True,
)
def calculate_risk_margin_coc(
    cost_of_capital_rate: float,
    scr_by_year: Optional[Dict[int, float]] = None,
    discount_curve: Optional[Dict[int, float]] = None,
) -> Dict[str, Any]:
    """
    Compute Risk Margin using the cost-of-capital approach.

    Args:
        cost_of_capital_rate: annual CoC rate (e.g., 0.06)
        scr_by_year: optional {t: SCR_t}; if omitted, uses example {1: 100, 2: 80, 3: 60}
        discount_curve: optional {t: risk-free rate for year t}; if omitted, uses 2%% per year

    Returns:
        Dict with RM by year and total.
    """
    if scr_by_year is None:
        scr_by_year = {1: 100.0, 2: 80.0, 3: 60.0}
    if discount_curve is None:
        discount_curve = {t: 0.02 for t in scr_by_year}
    rm_by_year: Dict[int, float] = {}
    total_rm = 0.0
    for t, scr in scr_by_year.items():
        r = discount_curve.get(t, 0.0)
        term = scr * cost_of_capital_rate / ((1.0 + r) ** t)
        rm_by_year[t] = round(term, 2)
        total_rm += term
    return {
        "risk_margin_by_year": rm_by_year,
        "risk_margin_total": round(total_rm, 2),
        "parameters": {
            "cost_of_capital_rate": cost_of_capital_rate
        }
    }



@tool(
    name="technical_margin_analysis",
    description="Compute technical margin = Premium - Claims - Expenses - Commissions, plus key ratios.",
    show_result=True,
)
def technical_margin_analysis(
    premium_earned: float,
    claims_incurred: float,
    expenses: float,
    commissions: float = 0.0
) -> Dict[str, Any]:
    """
    Compute a basic technical margin and ratios.

    Args:
        premium_earned: Earned premium
        claims_incurred: Incurred claims
        expenses: Operating expenses
        commissions: Commissions/brokerage

    Returns:
        Dict with margin and ratios (loss, expense, combined).
    """
    margin = premium_earned - claims_incurred - expenses - commissions
    loss_ratio = (claims_incurred / premium_earned) if premium_earned else 0.0
    expense_ratio = (expenses / premium_earned) if premium_earned else 0.0
    commission_ratio = (commissions / premium_earned) if premium_earned else 0.0
    combined_ratio = loss_ratio + expense_ratio + commission_ratio
    return {
        "premium_earned": round(premium_earned, 2),
        "claims_incurred": round(claims_incurred, 2),
        "expenses": round(expenses, 2),
        "commissions": round(commissions, 2),
        "technical_margin": round(margin, 2),
        "ratios": {
            "loss_ratio": round(loss_ratio, 4),
            "expense_ratio": round(expense_ratio, 4),
            "commission_ratio": round(commission_ratio, 4),
            "combined_ratio": round(combined_ratio, 4),
        }
    }



@tool(
    name="variance_bridge_expected_to_actual",
    description="Simple variance bridge: Expected vs Actual for premium, claims, expenses. Pass expected and actual dicts, or omit for example values.",
    show_result=True,
)
def variance_bridge_expected_to_actual(
    expected: Optional[Dict[str, float]] = None,
    actual: Optional[Dict[str, float]] = None,
) -> Dict[str, Any]:
    """
    Decompose variance between Expected and Actual for key items.

    Args:
        expected: optional {"premium": x, "claims": y, "expenses": z}; if omitted uses example
        actual:   optional {"premium": x, "claims": y, "expenses": z}; if omitted uses example

    Returns:
        Dict with component variances, total variance, and percentage contributions.
    """
    if expected is None:
        expected = {"premium": 1000.0, "claims": 600.0, "expenses": 200.0}
    if actual is None:
        actual = {"premium": 1050.0, "claims": 620.0, "expenses": 190.0}
    keys = ["premium", "claims", "expenses"]
    components: Dict[str, float] = {}
    total = 0.0
    for k in keys:
        diff = actual.get(k, 0.0) - expected.get(k, 0.0)
        components[k] = round(diff, 2)
        total += diff

    pct_contrib = {k: (components[k] / total) if total != 0 else 0.0 for k in keys}
    return {
        "components": components,
        "total_variance": round(total, 2),
        "percentage_contribution": {k: round(v, 4) for k, v in pct_contrib.items()}
    }

@tool(
    name="generate_close_calendar",
    description="Generate a month-end close calendar from a period end date and step offsets.",
    show_result=True,
)
def generate_close_calendar(
    period_end_date: str,
    step_offsets_days: Dict[str, int] = None
) -> Dict[str, Any]:
    """
    Build a simple close calendar.

    Args:
        period_end_date: ISO date 'YYYY-MM-DD' (the accounting period end)
        step_offsets_days: {step_name: offset_in_days_relative_to_period_end}
                           Defaults to a common close sequence.

    Returns:
        Dict with steps and due dates.
    """
    if step_offsets_days is None:
        step_offsets_days = {
            "data_cutoff": 1,
            "dq_checks_complete": 2,
            "reserving_lock": 4,
            "margin_review": 6,
            "management_signoff": 8,
            "pack_assembled": 9
        }
    try:
        ped = datetime.strptime(period_end_date, "%Y-%m-%d")
    except ValueError:
        return {"error": "Invalid period_end_date; expected YYYY-MM-DD."}

    schedule = []
    for step, offset in step_offsets_days.items():
        due = ped + timedelta(days=offset)
        schedule.append({
            "step": step,
            "due_date": due.strftime("%Y-%m-%d")
        })
    schedule.sort(key=lambda x: x["due_date"])
    return {"period_end_date": period_end_date, "schedule": schedule}



@tool(
    name="control_checklist_summary",
    description="Summarize control checklist statuses with counts and failing items.",
    show_result=True,
)
def control_checklist_summary(
    controls: List[Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Summarize a list of controls with status.

    Args:
        controls: list of {"name": str, "status": "OK" | "Fail" | "NA", "owner": str (optional)}

    Returns:
        Dict with counts and failing controls list.
    """
    counts = {"OK": 0, "Fail": 0, "NA": 0}
    failing: List[Dict[str, Any]] = []
    for c in controls:
        status = str(c.get("status", "NA")).upper()
        if status not in counts:
            status = "NA"
        counts[status] += 1
        if status == "FAIL":
            failing.append({"name": c.get("name", "unknown"), "owner": c.get("owner", "")})
    return {"counts": counts, "failing_controls": failing}



@tool(
    name="assemble_regulatory_pack",
    description="Create an ordered outline of a regulatory/audit pack from sectioned items.",
    show_result=True,
)
def assemble_regulatory_pack(
    items: List[Dict[str, str]],
    section_order: List[str]
) -> Dict[str, Any]:
    """
    Assemble a pack outline from item summaries.

    Args:
        items: list of {"section": str, "title": str, "content_summary": str}
        section_order: desired section order

    Returns:
        Dict with ordered table of contents and counts.
    """
    toc: List[Dict[str, str]] = []
    for sec in section_order:
        for it in items:
            if it.get("section") == sec:
                toc.append({"section": sec, "title": it.get("title", "")})
    return {"table_of_contents": toc, "sections_count": len(set(section_order)), "items_count": len(items)}




@tool(
    name="select_ifrs17_measurement_model",
    description="Rule-based selector: GMM vs PAA vs VFA based on product traits.",
    show_result=True,
)
def select_ifrs17_measurement_model(
    product_type: str,
    contract_length_years: float,
    has_direct_participation_features: bool,
    revenue_pattern: str = "level"
) -> Dict[str, Any]:
    """
    Select a plausible IFRS 17 measurement model (simplified rules).

    Args:
        product_type: e.g., 'short-tail non-life', 'life annuity', 'savings'
        contract_length_years: typical coverage duration in years
        has_direct_participation_features: True if direct participating contracts
        revenue_pattern: 'level'/'front-loaded' (informative only)

    Returns:
        Dict with selected model and rationale.
    """
    model = "GMM"
    rationale = []
    if has_direct_participation_features:
        model = "VFA"
        rationale.append("Direct participating features detected.")
    elif contract_length_years <= 1.0 and "non-life" in product_type.lower():
        model = "PAA"
        rationale.append("Short coverage period (<=1y) and non-life: PAA reasonable approximation.")
    else:
        rationale.append("Defaulting to GMM based on duration/features.")
    return {
        "selected_model": model,
        "rationale": rationale,
        "inputs": {
            "product_type": product_type,
            "contract_length_years": contract_length_years,
            "has_direct_participation_features": has_direct_participation_features,
            "revenue_pattern": revenue_pattern
        }
    }



@tool(
    name="build_qrt_simplified",
    description="Build a simplified Solvency II QRT-like snapshot from BEL, Risk Margin, Own Funds.",
    show_result=True,
)
def build_qrt_simplified(
    bel_net: float,
    risk_margin: float,
    own_funds: float
) -> Dict[str, Any]:
    """
    Construct a tiny QRT-like structure (highly simplified).

    Args:
        bel_net: Best Estimate Liabilities (net of reinsurance)
        risk_margin: Risk margin
        own_funds: Eligible own funds

    Returns:
        Dict with balance subtotals and solvency indicators.
    """
    technical_provisions = bel_net + risk_margin
    coverage = (own_funds / technical_provisions) if technical_provisions else 0.0
    return {
        "tp": {
            "bel_net": round(bel_net, 2),
            "risk_margin": round(risk_margin, 2),
            "technical_provisions": round(technical_provisions, 2),
        },
        "own_funds": round(own_funds, 2),
        "coverage_indicator": round(coverage, 4)
    }



@tool(
    name="reconcile_actuarial_to_ledger",
    description="Compare actuarial figures to ledger balances with tolerance flags.",
    show_result=True,
)
def reconcile_actuarial_to_ledger(
    actuarial: Dict[str, float],
    ledger: Dict[str, float],
    tolerance_abs: float = 1.0,
    tolerance_pct: float = 0.005
) -> Dict[str, Any]:
    """
    Reconcile key balances and flag differences.

    Args:
        actuarial: {"reserves": x, "premiums": y, "claims": z, ...}
        ledger: same keys as actuarial
        tolerance_abs: absolute difference tolerance
        tolerance_pct: percentage tolerance vs ledger

    Returns:
        Dict with differences, flags per key, and overall status.
    """
    diffs: Dict[str, Dict[str, Any]] = {}
    all_ok = True
    for k, led_val in ledger.items():
        act_val = actuarial.get(k, 0.0)
        diff = act_val - led_val
        pct = (diff / led_val) if led_val != 0 else 0.0
        ok = (abs(diff) <= tolerance_abs) or (abs(pct) <= tolerance_pct)
        if not ok:
            all_ok = False
        diffs[k] = {
            "actuarial": round(act_val, 2),
            "ledger": round(led_val, 2),
            "difference": round(diff, 2),
            "difference_pct_of_ledger": round(pct, 4),
            "within_tolerance": ok
        }
    return {
        "items": diffs,
        "overall_reconciled": all_ok,
        "tolerance_abs": tolerance_abs,
        "tolerance_pct": tolerance_pct
    }




@tool(
    name="kpi_trend_and_alerts",
    description="Compute simple trend (first→last) for KPIs and raise alerts on threshold breaches.",
    show_result=True,
)
def kpi_trend_and_alerts(
    kpi_series: Dict[str, List[float]],
    alert_thresholds: Dict[str, float]
) -> Dict[str, Any]:
    """
    Trend KPIs and compare last value to threshold.

    Args:
        kpi_series: {kpi_name: [v1, v2, ..., vn]}
        alert_thresholds: {kpi_name: threshold_max_allowed} (alert if last > threshold)

    Returns:
        Dict with trend per KPI and alert flags.
    """
    output: Dict[str, Any] = {"kpis": {}}
    for name, series in kpi_series.items():
        if not series:
            output["kpis"][name] = {"error": "Empty series."}
            continue
        first, last = series[0], series[-1]
        trend_abs = last - first
        trend_pct = (trend_abs / first) if first != 0 else 0.0
        threshold = alert_thresholds.get(name, None)
        alert = (threshold is not None) and (last > threshold)
        output["kpis"][name] = {
            "first": round(first, 2),
            "last": round(last, 2),
            "trend_abs": round(trend_abs, 2),
            "trend_pct": round(trend_pct, 4),
            "threshold": threshold,
            "alert": alert
        }
    return output



@tool(
    name="detect_model_drift_simple",
    description="Compare baseline vs current model metrics; flag drift if relative change exceeds threshold.",
    show_result=True,
)
def detect_model_drift_simple(
    baseline_metrics: Dict[str, float],
    current_metrics: Dict[str, float],
    drift_threshold: float = 0.1
) -> Dict[str, Any]:
    """
    Simple drift detector on scalar metrics (e.g., MAE, AUC).

    Args:
        baseline_metrics: {metric: value}
        current_metrics: {metric: value}
        drift_threshold: relative change (e.g., 0.1 for 10%)

    Returns:
        Dict with per-metric drift pct and alerts.
    """
    results: Dict[str, Dict[str, Any]] = {}
    for m, base in baseline_metrics.items():
        cur = current_metrics.get(m, base)
        if base == 0:
            drift = 0.0 if cur == 0 else float("inf")
        else:
            drift = (cur - base) / base
        results[m] = {
            "baseline": round(base, 6),
            "current": round(cur, 6),
            "drift_pct": (None if drift == float("inf") else round(drift, 6)),
            "alert": (abs(drift) > drift_threshold) if drift != float("inf") else True
        }
    return {
        "drift_threshold": drift_threshold,
        "metrics": results
    }



@tool(
    name="build_dashboard_snapshot",
    description="Assemble a dashboard snapshot from named sections (KPIs, Risks, Actions).",
    show_result=True,
)
def build_dashboard_snapshot(
    sections: Dict[str, Dict[str, Any]]
) -> Dict[str, Any]:
    """
    Package a simple dashboard payload for UI rendering/logging.

    Args:
        sections: {"KPIs": {...}, "Risks": {...}, "Actions": {...}, ...}

    Returns:
        Dict with normalized keys and counts for each section.
    """
    normalized = {}
    counts = {}
    for sec, payload in sections.items():
        normalized[sec] = payload
        counts[sec] = (len(payload) if isinstance(payload, dict) else 1)
    return {
        "snapshot": normalized,
        "section_counts": counts,
        "generated_at": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")
    }

