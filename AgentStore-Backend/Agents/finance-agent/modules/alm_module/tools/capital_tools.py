"""
ALM Tools - Capital & Solvency
Tools for capital adequacy, contingency funding, and balance sheet optimization
"""

import json
import pandas as pd
from typing import Dict, Any


def simulate_contingency_funding(cash_flows: str, liquidity_buffer: float, threshold: float = 0.1) -> str:
    """
    Simulate funding gaps and check if contingency funding is needed.

    Parameters:
    - cash_flows: JSON string — list of objects with keys Date (str), Inflows (float), Outflows (float).
                  Example: '[{"Date":"2024-01","Inflows":500000,"Outflows":300000}]'
    - liquidity_buffer: Amount of pre-existing liquidity buffer.
    - threshold: Fraction of short-term obligations triggering emergency funding.

    Returns:
    - JSON string with 'funding_gap' and 'trigger_contingency' boolean.
    """
    try:
        data = json.loads(cash_flows) if isinstance(cash_flows, str) else cash_flows
        df = pd.DataFrame(data)
        df['Net'] = df['Inflows'] - df['Outflows']
        cumulative_net = df['Net'].cumsum() + liquidity_buffer
        min_balance = float(cumulative_net.min())

        trigger = bool(min_balance < float(df['Outflows'].max()) * threshold)
        funding_gap = round(-min_balance, 2) if min_balance < 0 else 0

        return json.dumps({'funding_gap': funding_gap, 'trigger_contingency': trigger})

    except Exception as e:
        return json.dumps({'error': str(e)})


def optimize_balance_sheet(assets: str, liabilities: str, max_asset_share: float = 0.25) -> str:
    """
    Suggest simple balance sheet adjustments to improve capital efficiency while remaining compliant.

    Parameters:
    - assets: JSON string — list of objects with keys AssetClass (str), Amount (float), Yield (float).
              Example: '[{"AssetClass":"Bonds","Amount":5000000,"Yield":0.04}]'
    - liabilities: JSON string — list of objects with keys LiabilityClass (str), Amount (float), Cost (float).
                   Example: '[{"LiabilityClass":"Deposits","Amount":3000000,"Cost":0.015}]'
    - max_asset_share: Maximum fraction of total assets for any single class.

    Returns:
    - JSON string with recommended asset and liability allocations.
    """
    try:
        assets_data = json.loads(assets) if isinstance(assets, str) else assets
        liabilities_data = json.loads(liabilities) if isinstance(liabilities, str) else liabilities

        asset_df = pd.DataFrame(assets_data)
        total_assets = float(asset_df['Amount'].sum())

        asset_df['AdjustedAmount'] = asset_df['Amount'].apply(
            lambda x: min(x, total_assets * max_asset_share)
        )
        excess = total_assets - float(asset_df['AdjustedAmount'].sum())
        if excess > 0:
            high_yield_idx = asset_df['Yield'].idxmax()
            asset_df.loc[high_yield_idx, 'AdjustedAmount'] += excess

        lib_df = pd.DataFrame(liabilities_data).sort_values('Cost')

        return json.dumps({
            'recommended_assets': asset_df.to_dict(orient='records'),
            'recommended_liabilities': lib_df.to_dict(orient='records')
        }, indent=2)

    except Exception as e:
        return json.dumps({'error': str(e)})
