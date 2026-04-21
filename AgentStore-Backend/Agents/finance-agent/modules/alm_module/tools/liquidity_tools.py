"""
ALM Tools - Liquidity Analysis
Tools for analyzing liquidity gaps and cash flow management
"""

import json
import pandas as pd
from typing import List


def calculate_liquidity_gaps(balance_sheet: str, time_buckets: List[int]) -> str:
    """
    Calculates cumulative liquidity gaps across different time buckets.

    Args:
        balance_sheet: JSON string — list of objects with keys Category ('Assets' or 'Liabilities'), Amount (float), Maturity (int, days).
                       Example: '[{"Category":"Assets","Amount":500,"Maturity":150}, {"Category":"Liabilities","Amount":2500,"Maturity":7}]'
        time_buckets: List of day boundaries defining the buckets, e.g. [0, 30, 180, 365].

    Returns:
        JSON string with liquidity gap per bucket.
    """
    try:
        data = json.loads(balance_sheet) if isinstance(balance_sheet, str) else balance_sheet
        df = pd.DataFrame(data)

        gaps = []
        for i in range(len(time_buckets) - 1):
            start, end = time_buckets[i], time_buckets[i + 1]
            inflows = df[(df['Category'] == 'Assets') &
                         (df['Maturity'] >= start) &
                         (df['Maturity'] < end)]['Amount'].sum()
            outflows = df[(df['Category'] == 'Liabilities') &
                          (df['Maturity'] >= start) &
                          (df['Maturity'] < end)]['Amount'].sum()
            gap = inflows - outflows
            gaps.append({'Bucket': f'{start}-{end} days', 'Inflows': round(float(inflows), 2),
                         'Outflows': round(float(outflows), 2), 'LiquidityGap': round(float(gap), 2)})

        return json.dumps(gaps, indent=2)

    except Exception as e:
        return json.dumps({'error': str(e)})


# Sample data for documentation
calculate_liquidity_gaps.sampleData = {
    "balance_sheet": '[{"Category":"Assets","Amount":500,"Maturity":150},{"Category":"Assets","Amount":1200,"Maturity":180},{"Category":"Liabilities","Amount":2500,"Maturity":7},{"Category":"Liabilities","Amount":1800,"Maturity":365}]',
    "time_buckets": [0, 30, 180, 365]
}
