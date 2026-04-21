"""
ALM Tools - Interest Rate Risk
Tools for calculating EVE and NII sensitivity to interest rate changes
"""

import json
import pandas as pd


def calculate_eve_sensitivity(asset_cf: str, liability_cf: str, delta_rate: float) -> str:
    """
    Calculates the change in Economic Value of Equity (EVE) due to interest rate shock.

    Parameters:
    - asset_cf: JSON string — list of objects with keys Maturity (int, days), Amount (float), Rate (float).
                Example: '[{"Maturity":30,"Amount":500000,"Rate":0.03}]'
    - liability_cf: JSON string — same format as asset_cf.
    - delta_rate: Shock in decimal (e.g. 0.01 for +100bps).

    Returns:
    - JSON string with EVE change value.
    """
    try:
        a_data = json.loads(asset_cf) if isinstance(asset_cf, str) else asset_cf
        l_data = json.loads(liability_cf) if isinstance(liability_cf, str) else liability_cf

        a_df = pd.DataFrame(a_data)
        l_df = pd.DataFrame(l_data)

        asset_change = float((a_df['Amount'] * delta_rate * a_df['Maturity'] / 365).sum())
        liability_change = float((l_df['Amount'] * delta_rate * l_df['Maturity'] / 365).sum())
        eve_change = asset_change - liability_change

        return json.dumps({'eve_change': round(eve_change, 2), 'delta_rate': delta_rate})

    except Exception as e:
        return json.dumps({'error': str(e)})


def calculate_nii_sensitivity(asset_cf: str, liability_cf: str, delta_rate: float) -> str:
    """
    Calculates the change in Net Interest Income (NII) for the next year.

    Parameters:
    - asset_cf: JSON string — list of objects with keys Amount (float), Rate (float).
                Example: '[{"Amount":500000,"Rate":0.03}]'
    - liability_cf: JSON string — same format as asset_cf.
    - delta_rate: Shock in decimal (e.g. 0.01 for +100bps).

    Returns:
    - JSON string with NII change value.
    """
    try:
        a_data = json.loads(asset_cf) if isinstance(asset_cf, str) else asset_cf
        l_data = json.loads(liability_cf) if isinstance(liability_cf, str) else liability_cf

        a_df = pd.DataFrame(a_data)
        l_df = pd.DataFrame(l_data)

        asset_impact = float((a_df['Amount'] * (a_df['Rate'] + delta_rate)).sum())
        liability_impact = float((l_df['Amount'] * (l_df['Rate'] + delta_rate)).sum())
        nii_change = asset_impact - liability_impact

        return json.dumps({'nii_change': round(nii_change, 2), 'delta_rate': delta_rate})

    except Exception as e:
        return json.dumps({'error': str(e)})
