"""
ALM Tools - Risk Analysis
Tools for liquidity projection, interest rate sensitivity, funding strategy, and risk metrics
"""

import json
import pandas as pd
from typing import List, Dict, Any, Optional


def project_liquidity(cash_flows: str, off_balance_sheet: Optional[str] = None, stress_factor: float = 1.0) -> str:
    """
    Projects liquidity positions over time, including off-balance-sheet items and optional stress adjustments.

    Parameters:
    - cash_flows: JSON string — list of objects with keys Date (str), Inflows (float), Outflows (float).
                  Example: '[{"Date":"2024-01","Inflows":500000,"Outflows":300000}]'
    - off_balance_sheet: Optional JSON string — list of objects with keys Date (str), Commitments (float).
    - stress_factor: Multiplier to simulate stressed outflows (>1 means more outflows)

    Returns:
    - JSON string with projected liquidity and net positions
    """
    try:
        data = json.loads(cash_flows) if isinstance(cash_flows, str) else cash_flows
        df = pd.DataFrame(data)
        df['NetCashFlow'] = df['Inflows'] - df['Outflows'] * stress_factor

        if off_balance_sheet:
            obs_data = json.loads(off_balance_sheet) if isinstance(off_balance_sheet, str) else off_balance_sheet
            obs_df = pd.DataFrame(obs_data)
            df = df.merge(obs_df, on='Date', how='left')
            df['Commitments'] = df['Commitments'].fillna(0)
            df['NetCashFlow'] -= df['Commitments']

        df['CumulativeLiquidity'] = df['NetCashFlow'].cumsum()
        df['LiquidityGap'] = df['CumulativeLiquidity'].apply(lambda x: min(x, 0))

        result = df[['Date', 'Inflows', 'Outflows', 'NetCashFlow', 'CumulativeLiquidity', 'LiquidityGap']]
        return result.to_json(orient='records', indent=2)

    except Exception as e:
        return json.dumps({'error': str(e)})


def calculate_interest_rate_sensitivity(portfolio: str, rate_shifts: List[float]) -> str:
    """
    Calculates sensitivity of Net Interest Income (NII) and Economic Value of Equity (EVE) to interest rate changes.

    Parameters:
    - portfolio: JSON string — list of objects with keys Instrument (str), Type ('Asset' or 'Liability'),
                 Amount (float), Rate (float), Duration (float).
                 Example: '[{"Instrument":"Bond","Type":"Asset","Amount":1000000,"Rate":0.05,"Duration":3}]'
    - rate_shifts: List of interest rate changes in decimals, e.g. [0.01, -0.01, 0.02] for +1%, -1%, +2%.

    Returns:
    - JSON string with NII and EVE sensitivity for each rate shift.
    """
    try:
        data = json.loads(portfolio) if isinstance(portfolio, str) else portfolio
        port_df = pd.DataFrame(data)

        results = []
        for shift in rate_shifts:
            df = port_df.copy()
            df['ShiftedRate'] = df['Rate'] + shift
            df['NII_Impact'] = df.apply(
                lambda x: x['Amount'] * (x['ShiftedRate'] - x['Rate']) * (1 if x['Type'] == 'Asset' else -1),
                axis=1
            )
            df['EVE_Impact'] = df.apply(
                lambda x: x['Amount'] * x['Duration'] * (x['ShiftedRate'] - x['Rate']) * (1 if x['Type'] == 'Asset' else -1),
                axis=1
            )
            results.append({
                'RateShift': shift,
                'TotalNIIImpact': round(float(df['NII_Impact'].sum()), 2),
                'TotalEVEImpact': round(float(df['EVE_Impact'].sum()), 2)
            })

        return json.dumps(results, indent=2)

    except Exception as e:
        return json.dumps({'error': str(e)})


def monitor_daily_liquidity(cash_positions: str) -> str:
    """
    Monitors daily liquidity positions and calculates key liquidity metrics.

    Parameters:
    - cash_positions: JSON string — list of objects with keys Date (str), Currency (str),
                      Inflows (float), Outflows (float), StartingBalance (float).
                      Example: '[{"Date":"2024-01-01","Currency":"EUR","Inflows":200000,"Outflows":150000,"StartingBalance":500000}]'

    Returns:
    - JSON string with ending balances, net cash flow, and liquidity ratios.
    """
    try:
        data = json.loads(cash_positions) if isinstance(cash_positions, str) else cash_positions
        df = pd.DataFrame(data)
        df['NetCashFlow'] = df['Inflows'] - df['Outflows']
        df['EndingBalance'] = df['StartingBalance'] + df['NetCashFlow']
        df['LiquidityRatio'] = df['EndingBalance'] / df['Outflows'].replace(0, 1)

        result = df[['Date', 'Currency', 'StartingBalance', 'Inflows', 'Outflows', 'NetCashFlow', 'EndingBalance', 'LiquidityRatio']]
        return result.to_json(orient='records', indent=2)

    except Exception as e:
        return json.dumps({'error': str(e)})


def simulate_funding_strategy(current_liquidity: float, funding_options: List[Dict[str, Any]]) -> str:
    """
    Simulates optimal funding allocation to meet liquidity needs at minimal cost.

    Parameters:
    - current_liquidity: Current cash position (float). Negative means a funding need.
    - funding_options: List of funding source objects, each with keys:
        - Source (str): Funding source name
        - Available (float): Maximum amount available
        - Cost (float): Interest rate or cost of funding (e.g. 0.03 for 3%)
      Example: [{"Source":"Central Bank","Available":5000000,"Cost":0.02},{"Source":"Interbank","Available":3000000,"Cost":0.035}]

    Returns:
    - JSON string with recommended funding allocation and total projected cost.
    """
    try:
        options = funding_options if isinstance(funding_options, list) else json.loads(funding_options)

        funding_allocation = {}
        remaining_need = max(0, -current_liquidity)
        total_cost = 0.0

        for option in sorted(options, key=lambda x: x['Cost']):
            if remaining_need <= 0:
                break
            allocated = min(option['Available'], remaining_need)
            funding_allocation[option['Source']] = round(allocated, 2)
            total_cost += allocated * option['Cost']
            remaining_need -= allocated

        return json.dumps({
            'FundingAllocation': funding_allocation,
            'TotalCost': round(total_cost, 2),
            'UnfundedAmount': round(remaining_need, 2) if remaining_need > 0 else 0
        }, indent=2)

    except Exception as e:
        return json.dumps({'error': str(e)})
