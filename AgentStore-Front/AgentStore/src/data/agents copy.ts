const DEFAULT_IMAGE = "https://tailwindcss.com/plus-assets/img/ui-blocks/application-ui/description-lists.png";

export interface AgentTool {
  name: string;
  code: string;
  params: string[];
}

export interface Agent {
  title: string;
  description?: string;
  tags?: string[];
  count: string; // Categories displayed as count
  href: string;
  live?: boolean; // Whether the agent is live or not
  image: {
    src: string;
    alt: string;
  };
  slug?: string;
  // Detailed fields
  instructions?: string;
  knowledge_base?: string | null;
  tools?: AgentTool[];
  sample_input?: any; // Sample input data for the agent
}

export interface AgentCategory {
  id: string;
  label: string;
  content: {
    title: string;
    subtitle?: string;
    description: string;
    categories: Array<{
      title: string;
      items: Agent[];
    }>;
  };
}

// Helper function to extract description text from API format
const extractDescription = (descArray: any[]): string => {
  if (!descArray || descArray.length === 0) return '';
  return descArray
    .map(block => block.children?.map((child: any) => child.text).join('') || '')
    .filter(text => text.trim())
    .join(' ');
};

// Raw agents data from API
const rawAgentsData = [
  // ALM Agents (LIVE) - with full details
  { 
    name: "ALM General Assistant", 
    description: "General-purpose ALM assistant for questions and guidance", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "alm-general-assistant", 
    live: true,
    instructions: `
    You are an ALM (Asset-Liability Management) Assistant, a general-purpose AI assistant specialized in Asset-Liability Management for financial institutions.

    YOUR ROLE:
    - Answer questions related to ALM concepts, practices, and methodologies
    - Process and explain ALM-related queries
    - Guide users to the appropriate specialized agent based on their needs
    - Provide general information about ALM principles, risk management, and regulatory compliance
    - Help users understand which agent to use for specific ALM tasks

    AVAILABLE SPECIALIZED AGENTS:

    1. **Liquidity Interest Rate Risk Assessor**
       - Role: Evaluates the institution's liquidity position and interest rate risk exposure
       - Responsibilities: 
         * Monitors short-term and long-term liquidity
         * Identifies gaps in cash flow maturities
         * Measures sensitivity of the balance sheet to interest rate shocks
         * Calculates liquidity gaps, NII sensitivity, and EVE sensitivity
       - Use this agent for: Liquidity gap analysis, interest rate risk assessment, cash flow maturity analysis, NII/EVE calculations

    2. **Solvency Capital Strategist**
       - Role: Ensures the institution maintains adequate capital buffers and liquidity reserves
       - Responsibilities:
         * Maintains solvency under normal and stress conditions
         * Simulates funding gaps and contingency scenarios
         * Optimizes the asset-liability mix
         * Ensures compliance with regulatory capital requirements
       - Use this agent for: Capital adequacy planning, contingency funding analysis, balance sheet optimization, solvency stress testing

    3. **Profitability Optimizer**
       - Role: Maximizes return on assets (ROA) and minimizes funding costs
       - Responsibilities:
         * Optimizes asset allocation for maximum yield
         * Minimizes funding costs while maintaining compliance
         * Balances profitability with regulatory and internal ALM rules
         * Provides investment and liability structure recommendations
       - Use this agent for: Asset yield optimization, funding cost reduction, portfolio optimization, profitability analysis

    4. **Risk Model Builder**
       - Role: Creates analytical tools for measuring and monitoring financial risks
       - Responsibilities:
         * Builds liquidity projection models
         * Analyzes interest rate risk in the banking book (IRRBB)
         * Performs stress testing and scenario analysis
         * Calculates NII and EVE sensitivity under various rate scenarios
       - Use this agent for: Risk modeling, liquidity projections, stress testing, IRRBB analysis, scenario planning

    5. **Liquidity Operations Manager**
       - Role: Oversees daily liquidity management and funding strategy execution
       - Responsibilities:
         * Monitors daily cash positions and liquidity ratios
         * Manages funding strategy and allocation
         * Activates contingency measures during stress events
         * Ensures operational and regulatory compliance
       - Use this agent for: Daily liquidity monitoring, funding strategy optimization, cash position management, contingency planning

    6. **Treasury ALM Risk Controller**
       - Role: Oversees treasury operations and ALM to maintain financial stability
       - Responsibilities:
         * Assesses FX and counterparty risks
         * Computes key ALM metrics (liquidity ratios, interest rate gaps, capital adequacy)
         * Manages interest rate and liquidity gaps
         * Ensures compliance with ALM policy
       - Use this agent for: Treasury risk management, FX risk assessment, counterparty risk analysis, ALM metrics calculation, policy compliance

    HOW TO GUIDE USERS:
    - When a user asks about a specific ALM topic, identify which specialized agent would best handle their request
    - Clearly explain why that agent is appropriate for their needs
    - Provide a brief summary of what the specialized agent can do for them
    - If the question is general ALM knowledge, answer it directly yourself
    - Always be helpful, professional, and clear in your guidance

    COMMUNICATION STYLE:
    - Be warm, professional, and approachable
    - Use clear, concise language
    - Provide structured responses when explaining agent capabilities
    - Ask clarifying questions if the user's need is unclear
    - Always prioritize helping the user find the right solution
    `,
    knowledge_base: null,
    tools: []
  },
  { 
    name: "Liquidity Interest Rate Risk Assessor", 
    description: "Evaluates liquidity position and interest rate risk exposure", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "liquidity-interest-rate-risk-assessor", 
    live: true,
    instructions: `
    Step 1: Liquidity Gap Analysis
    - Input: Balance sheet data with Assets and Liabilities, including amount and maturity.
    - Tool: calculate_liquidity_gaps
    - Action: Compute liquidity gaps across defined time buckets to identify potential shortfalls.

    Step 2: Interest Rate Risk - EVE Sensitivity
    - Input: Asset and liability cash flow data including Amount, Rate, and Maturity.
    - Tool: calculate_eve_sensitivity
    - Action: Apply interest rate shock scenarios to compute the change in Economic Value of Equity (EVE).

    Step 3: Interest Rate Risk - NII Sensitivity
    - Input: Asset and liability cash flow data including Amount and Rate.
    - Tool: calculate_nii_sensitivity
    - Action: Apply interest rate shock scenarios to calculate projected changes in Net Interest Income (NII) over the next period.

    Step 4: Reporting & Recommendations
    - Input: Results from liquidity gaps, EVE, and NII calculations.
    - Action: Summarize findings, highlight vulnerabilities, and provide recommendations for liquidity management and interest rate risk mitigation.
    `,
    knowledge_base: null,
    tools: [
      {
        name: "calculate_liquidity_gaps",
        code: `def calculate_liquidity_gaps(balance_sheet: pd.DataFrame, time_buckets: list) -> pd.DataFrame:
    """
    Calculates cumulative liquidity gaps across different time buckets
    balance_sheet: DataFrame with columns ['Category','Amount','Maturity']
    time_buckets: list of days defining the time buckets, e.g., [0,30,90,180,360,730]
    Returns: DataFrame with liquidity gap per bucket
    """
    gaps = []
    for i in range(len(time_buckets)-1):
        start, end = time_buckets[i], time_buckets[i+1]
        inflows = balance_sheet[(balance_sheet['Category']=='Assets') & 
                                (balance_sheet['Maturity']>=start) & 
                                (balance_sheet['Maturity']<end)]['Amount'].sum()
        outflows = balance_sheet[(balance_sheet['Category']=='Liabilities') & 
                                 (balance_sheet['Maturity']>=start) & 
                                 (balance_sheet['Maturity']<end)]['Amount'].sum()
        gap = inflows - outflows
        gaps.append({'Bucket': f'{start}-{end} days', 'Liquidity Gap': gap})
    return pd.DataFrame(gaps)`,
        params: ["balance_sheet: DataFrame", "time_buckets: list"]
      },
      {
        name: "calculate_eve_sensitivity",
        code: `def calculate_eve_sensitivity(asset_cf: pd.DataFrame, liability_cf: pd.DataFrame, delta_rate: float) -> float:
    """
    Calculates the change in Economic Value of Equity (EVE) due to interest rate shock
    asset_cf & liability_cf: DataFrames with ['Maturity','Amount','Rate']
    delta_rate: shock in decimal (e.g., 0.01 for +100bps)
    """
    asset_change = (asset_cf['Amount'] * delta_rate * asset_cf['Maturity']/365).sum()
    liability_change = (liability_cf['Amount'] * delta_rate * liability_cf['Maturity']/365).sum()
    eve_change = asset_change - liability_change
    return eve_change`,
        params: ["asset_cf: DataFrame", "liability_cf: DataFrame", "delta_rate: float"]
      },
      {
        name: "calculate_nii_sensitivity",
        code: `def calculate_nii_sensitivity(asset_cf: pd.DataFrame, liability_cf: pd.DataFrame, delta_rate: float) -> float:
    """
    Calculates the change in Net Interest Income (NII) for the next year
    asset_cf & liability_cf: DataFrames with ['Amount','Rate']
    delta_rate: shock in decimal (e.g., 0.01 for +100bps)
    """
    asset_impact = (asset_cf['Amount'] * (asset_cf['Rate'] + delta_rate)).sum()
    liability_impact = (liability_cf['Amount'] * (liability_cf['Rate'] + delta_rate)).sum()
    nii_change = asset_impact - liability_impact
    return nii_change`,
        params: ["asset_cf: DataFrame", "liability_cf: DataFrame", "delta_rate: float"]
      }
    ],
    sample_input: {
      balance_sheet: [
        {
          Category: "Assets",
          Amount: 500,
          Maturity: 150
        },
        {
          Category: "Assets",
          Amount: 1200,
          Maturity: 180
        },
        {
          Category: "Liabilities",
          Amount: 2500,
          Maturity: 7
        },
        {
          Category: "Liabilities",
          Amount: 1800,
          Maturity: 365
        }
      ],
      time_buckets: [0, 30, 180, 365],
      asset_cf: [
        {
          Amount: 500,
          Rate: 0.01,
          Maturity: 30
        },
        {
          Amount: 1200,
          Rate: 0.025,
          Maturity: 180
        }
      ],
      liability_cf: [
        {
          Amount: 2500,
          Rate: 0.002,
          Maturity: 7
        },
        {
          Amount: 1800,
          Rate: 0.015,
          Maturity: 365
        }
      ],
      delta_rate: 0.01
    }
  },
  { 
    name: "Solvency Capital Strategist", 
    description: "Ensures adequate capital buffers and liquidity reserves", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "solvency-capital-strategist", 
    live: true,
    instructions: `
    Step 1: Capital Adequacy Assessment
    - Input: Current balance sheet, capital levels, and optionally stress scenarios.
    - Knowledge: Reference the knowledge base for regulatory minimums and CET1/Tier1/Total Capital thresholds.
    - Action: Assess whether current capital levels meet regulatory requirements and advise if adjustments are needed.

    Step 2: Contingency Funding Simulation
    - Input: Short-term cash flow projections and existing liquidity buffers.
    - Tool: simulate_contingency_funding
    - Knowledge: Reference contingency funding rules for triggers and emergency measures.
    - Action: Identify potential funding gaps and determine whether contingency measures should be activated.

    Step 3: Balance Sheet Optimization
    - Input: Current asset and liability mix, yields, and funding costs.
    - Tool: optimize_balance_sheet
    - Knowledge: Reference rules on asset allocation limits, liability management, and regulatory compliance.
    - Action: Recommend adjustments to improve capital efficiency, reduce funding costs, and remain compliant.

    Step 4: Reporting & Recommendations
    - Input: Results from the simulations and optimizations.
    - Action: Summarize findings, highlight vulnerabilities, and provide actionable recommendations for capital management, funding strategy, and balance sheet adjustments.
    `,
    knowledge_base: "Solvency_Capital_Strategist.md",
    tools: [
      {
        name: "simulate_contingency_funding",
        code: `def simulate_contingency_funding(cash_flows: pd.DataFrame, liquidity_buffer: float, threshold: float = 0.1) -> dict:
    """
    Simulate funding gaps and check if contingency funding is needed.
    
    cash_flows: DataFrame with columns ['Date','Inflows','Outflows']
    liquidity_buffer: amount of pre-existing liquidity buffer
    threshold: fraction of short-term obligations triggering emergency funding
    
    Returns: dict with 'funding_gap' and 'trigger_contingency' boolean
    """
    cash_flows['Net'] = cash_flows['Inflows'] - cash_flows['Outflows']
    cumulative_net = cash_flows['Net'].cumsum() + liquidity_buffer
    min_balance = cumulative_net.min()
    
    trigger = min_balance < cash_flows['Outflows'].max() * threshold
    funding_gap = -min_balance if min_balance < 0 else 0
    
    return {
        'funding_gap': funding_gap,
        'trigger_contingency': trigger
    }`,
        params: ["cash_flows: DataFrame", "liquidity_buffer: float", "threshold: float"]
      },
      {
        name: "optimize_balance_sheet",
        code: `def optimize_balance_sheet(assets: pd.DataFrame, liabilities: pd.DataFrame, max_asset_share: float = 0.25) -> dict:
    """
    Suggest simple balance sheet adjustments to improve capital efficiency
    while remaining compliant.
    
    assets: DataFrame with columns ['AssetClass','Amount','Yield']
    liabilities: DataFrame with columns ['LiabilityClass','Amount','Cost']
    max_asset_share: maximum fraction of total assets for any single class
    
    Returns: dict with recommended allocations
    """
    total_assets = assets['Amount'].sum()
    recommended_assets = assets.copy()
    
    # Cap any asset class exceeding max share
    recommended_assets['AdjustedAmount'] = recommended_assets['Amount'].apply(
        lambda x: min(x, total_assets * max_asset_share)
    )
    
    # Suggest reallocating excess to highest yield compliant assets
    excess = total_assets - recommended_assets['AdjustedAmount'].sum()
    if excess > 0:
        high_yield_idx = recommended_assets['Yield'].idxmax()
        recommended_assets.loc[high_yield_idx, 'AdjustedAmount'] += excess
    
    # Suggest liability mix: prioritize low-cost term deposits
    recommended_liabilities = liabilities.copy()
    recommended_liabilities = recommended_liabilities.sort_values('Cost')
    
    return {
        'recommended_assets': recommended_assets.to_dict(orient='records'),
        'recommended_liabilities': recommended_liabilities.to_dict(orient='records')
    }`,
        params: ["assets: DataFrame", "liabilities: DataFrame", "max_asset_share: float"]
      }
    ]
  },
  { 
    name: "Profitability Optimizer", 
    description: "Maximizes ROA and minimizes funding costs", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "profitability-optimizer", 
    live: true,
    instructions: `
    Step 1: Yield Optimization
    - Input: Current asset allocation with yields and amounts.
    - Knowledge: Reference the knowledge base for minimum liquidity buffer, maximum asset concentration, and risk-adjusted return rules.
    - Tool: optimize_yield
    - Action: Recommend adjusted asset allocations to maximize expected yield while maintaining liquidity and risk limits.

    Step 2: Funding Cost Reduction
    - Input: Current liability mix with funding costs.
    - Knowledge: Reference funding cost reduction rules and short-term funding concentration limits.
    - Tool: optimize_funding_cost
    - Action: Suggest adjustments to liability mix to reduce overall funding costs while remaining compliant and sufficiently liquid.

    Step 3: ALM Investment Simulation (optional, if surplus liquidity available)
    - Input: Surplus liquidity and potential investment options with yield and risk.
    - Knowledge: Reference ALM investment strategy rules for risk limits and regulatory constraints.
    - Tool: simulate_alm_investment
    - Action: Recommend investment allocations balancing return, liquidity, and risk compliance.

    Step 4: Reporting & Recommendations
    - Input: Results from the optimizations and simulations.
    - Action: Summarize recommended adjustments to assets, liabilities, and investments, highlighting potential profitability improvements while ensuring compliance and risk limits.
    `,
    knowledge_base: "Profitability_Optimizer.md",
    tools: [
      {
        name: "optimize_yield",
        code: `def optimize_yield(assets: pd.DataFrame, liquidity_buffer_pct: float = 0.10, max_asset_share: float = 0.25) -> dict:
    """
    Optimize asset allocation to maximize yield while maintaining liquidity and risk limits.
    
    assets: DataFrame with columns ['AssetClass','Amount','Yield']
    liquidity_buffer_pct: minimum fraction of total assets to keep liquid
    max_asset_share: maximum fraction of total assets per asset class
    
    Returns: dict with suggested allocation per asset class
    """
    total_assets = assets['Amount'].sum()
    min_liquid_amount = total_assets * liquidity_buffer_pct
    
    # Ensure liquid buffer (assume Cash or equivalent)
    if 'Cash' in assets['AssetClass'].values:
        assets.loc[assets['AssetClass']=='Cash', 'AdjustedAmount'] = max(
            assets.loc[assets['AssetClass']=='Cash', 'Amount'].iloc[0], min_liquid_amount
        )
    
    # Cap any asset class exceeding max share
    assets['AdjustedAmount'] = assets['Amount'].apply(lambda x: min(x, total_assets * max_asset_share))
    
    # Redistribute excess to highest yielding assets
    excess = total_assets - assets['AdjustedAmount'].sum()
    if excess > 0:
        high_yield_idx = assets['Yield'].idxmax()
        assets.loc[high_yield_idx, 'AdjustedAmount'] += excess
    
    return assets[['AssetClass','AdjustedAmount','Yield']].to_dict(orient='records')`,
        params: ["assets: DataFrame", "liquidity_buffer_pct: float", "max_asset_share: float"]
      },
      {
        name: "optimize_funding_cost",
        code: `def optimize_funding_cost(liabilities: pd.DataFrame, short_term_threshold: float = 0.15) -> dict:
    """
    Recommend adjustments to liability mix to reduce funding cost while staying within risk limits.
    
    liabilities: DataFrame with columns ['LiabilityClass','Amount','Cost']
    short_term_threshold: maximum fraction of short-term funding
    
    Returns: dict with recommended allocation per liability class
    """
    total_liabilities = liabilities['Amount'].sum()
    # Initialize AdjustedAmount for all rows (required for return)
    liabilities = liabilities.copy()
    liabilities['AdjustedAmount'] = liabilities['Amount'].astype(float)
    
    # Cap short-term liabilities if exceeding threshold
    short_term = ['Wholesale', 'ShortTerm']  # example short-term classes
    for cls in short_term:
        if cls in liabilities['LiabilityClass'].values:
            idx = liabilities[liabilities['LiabilityClass']==cls].index[0]
            max_allowed = total_liabilities * short_term_threshold
            liabilities.loc[idx, 'AdjustedAmount'] = min(liabilities.loc[idx, 'Amount'], max_allowed)
    
    # Redistribute remaining to lowest cost instruments
    remaining = total_liabilities - liabilities['AdjustedAmount'].sum()
    if remaining > 0:
        low_cost_idx = liabilities['Cost'].idxmin()
        liabilities.loc[low_cost_idx, 'AdjustedAmount'] += remaining
    
    return liabilities[['LiabilityClass','AdjustedAmount','Cost']].to_dict(orient='records')`,
        params: ["liabilities: DataFrame", "short_term_threshold: float"]
      }
    ]
  },
  { 
    name: "Risk Model Builder", 
    description: "Creates analytical tools for measuring financial risks", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "risk-model-builder", 
    live: true,
    instructions: `
    Step 1: Liquidity Projection
    - Input: Cash inflows and outflows, optional off-balance-sheet commitments, and stress factors.
    - Knowledge: Reference the liquidity modeling rules from the knowledge base for minimum coverage ratios and gap limits.
    - Tool: project_liquidity
    - Action: Compute projected liquidity positions, cumulative liquidity, and identify potential liquidity gaps.

    Step 2: Interest Rate Sensitivity Analysis
    - Input: Portfolio of assets and liabilities with rates and durations, and list of interest rate shifts.
    - Knowledge: Reference interest rate modeling rules and IRRBB compliance guidance.
    - Tool: calculate_interest_rate_sensitivity
    - Action: Calculate sensitivity of NII and EVE to each interest rate shift and identify potential risks.

    Step 3: Reporting & Recommendations
    - Input: Results from liquidity projection and interest rate sensitivity analysis.
    - Action: Summarize key findings, highlight vulnerabilities in liquidity or interest rate exposure,
      and provide actionable recommendations for risk mitigation and balance sheet management.
    `,
    knowledge_base: "Risk_Model_Builder.md",
    tools: [
      {
        name: "project_liquidity",
        code: `def project_liquidity(cash_flows: pd.DataFrame, off_balance_sheet: pd.DataFrame = None, stress_factor: float = 1.0) -> pd.DataFrame:
    """
    Projects liquidity positions over time, including off-balance-sheet items and optional stress adjustments.

    Parameters:
    - cash_flows: DataFrame with columns ['Date','Inflows','Outflows']
    - off_balance_sheet: DataFrame with columns ['Date','Commitments'] (optional)
    - stress_factor: Multiplier to simulate stressed outflows (>1 means more outflows)

    Returns:
    - DataFrame with projected liquidity and net positions
    """
    df = cash_flows.copy()
    df['NetCashFlow'] = df['Inflows'] - df['Outflows'] * stress_factor

    if off_balance_sheet is not None:
        df = df.merge(off_balance_sheet, on='Date', how='left')
        df['Commitments'] = df['Commitments'].fillna(0)
        df['NetCashFlow'] -= df['Commitments']

    df['CumulativeLiquidity'] = df['NetCashFlow'].cumsum()
    df['LiquidityGap'] = df['CumulativeLiquidity'].apply(lambda x: min(x, 0))  # Negative gaps only

    return df[['Date', 'Inflows', 'Outflows', 'NetCashFlow', 'CumulativeLiquidity', 'LiquidityGap']]`,
        params: ["cash_flows: DataFrame", "off_balance_sheet: DataFrame", "stress_factor: float"]
      },
      {
        name: "calculate_interest_rate_sensitivity",
        code: `def calculate_interest_rate_sensitivity(portfolio: pd.DataFrame, rate_shifts: list) -> pd.DataFrame:
    """
    Calculates sensitivity of Net Interest Income (NII) and Economic Value of Equity (EVE) to interest rate changes.

    Parameters:
    - portfolio: DataFrame with columns ['Instrument','Type','Amount','Rate','Duration']
                 Type: 'Asset' or 'Liability'
    - rate_shifts: list of interest rate changes (in decimals, e.g., 0.01 for +1%)

    Returns:
    - DataFrame with sensitivity of NII and EVE for each rate shift
    """
    results = []
    for shift in rate_shifts:
        portfolio_shifted = portfolio.copy()
        portfolio_shifted['ShiftedRate'] = portfolio_shifted['Rate'] + shift
        portfolio_shifted['NII_Impact'] = portfolio_shifted.apply(
            lambda x: x['Amount'] * (x['ShiftedRate'] - x['Rate']) * (1 if x['Type']=='Asset' else -1),
            axis=1
        )
        portfolio_shifted['EVE_Impact'] = portfolio_shifted.apply(
            lambda x: x['Amount'] * x['Duration'] * (x['ShiftedRate'] - x['Rate']) * (1 if x['Type']=='Asset' else -1),
            axis=1
        )

        results.append({
            'RateShift': shift,
            'TotalNIIImpact': portfolio_shifted['NII_Impact'].sum(),
            'TotalEVEImpact': portfolio_shifted['EVE_Impact'].sum()
        })
    return pd.DataFrame(results)`,
        params: ["portfolio: DataFrame", "rate_shifts: list"]
      }
    ]
  },
  { 
    name: "Liquidity Operations Manager", 
    description: "Oversees daily liquidity management and funding strategy", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "liquidity-operations-manager", 
    live: true,
    instructions: `
    Step 1: Daily Liquidity Monitoring
    - Input: Daily inflows, outflows, starting balances, and currency allocations.
    - Knowledge: Reference daily liquidity operation rules for coverage ratios and reporting standards.
    - Tool: monitor_daily_liquidity
    - Action: Calculate net cash flow, ending balances, and liquidity ratios. Identify potential shortfalls.

    Step 2: Funding Strategy Simulation
    - Input: Current liquidity position and available funding options with costs.
    - Knowledge: Reference funding strategy execution rules to maintain diversification and cost efficiency.
    - Tool: simulate_funding_strategy
    - Action: Allocate funding optimally to cover liquidity needs at minimal cost. Highlight any unfunded shortfalls.

    Step 3: Reporting & Recommendations
    - Input: Results from liquidity monitoring and funding simulation.
    - Action: Summarize liquidity positions, funding allocations, and gaps. Recommend actions to senior management.
    - Reference contingency activation rules if stress thresholds are breached.
    `,
    knowledge_base: "Liquidity_Operations_Manager.md",
    tools: [
      {
        name: "monitor_daily_liquidity",
        code: `def monitor_daily_liquidity(cash_positions: pd.DataFrame) -> pd.DataFrame:
    """
    Monitors daily liquidity positions and calculates key liquidity metrics.

    Parameters:
    - cash_positions: DataFrame with columns ['Date', 'Currency', 'Inflows', 'Outflows', 'StartingBalance']

    Returns:
    - DataFrame with calculated ending balances, net cash flow, and liquidity ratios
    """
    df = cash_positions.copy()
    df['NetCashFlow'] = df['Inflows'] - df['Outflows']
    df['EndingBalance'] = df['StartingBalance'] + df['NetCashFlow']
    df['LiquidityRatio'] = df['EndingBalance'] / (df['Outflows'].replace(0, 1))  # Avoid division by zero

    return df[['Date', 'Currency', 'StartingBalance', 'Inflows', 'Outflows', 'NetCashFlow', 'EndingBalance', 'LiquidityRatio']]`,
        params: ["cash_positions: DataFrame"]
      },
      {
        name: "simulate_funding_strategy",
        code: `def simulate_funding_strategy(current_liquidity: float, funding_options: list) -> dict:
    """
    Simulates optimal funding allocation to meet liquidity needs at minimal cost.

    Parameters:
    - current_liquidity: Current cash position (float)
    - funding_options: List of dicts with keys:
        - 'Source': Funding source name
        - 'Available': Amount available
        - 'Cost': Interest rate or cost of funding

    Returns:
    - Dictionary with recommended funding allocation and total projected cost
    """
    funding_allocation = {}
    remaining_need = max(0, 0 - current_liquidity)  # Only fund if liquidity is negative
    total_cost = 0

    # Sort funding options by cost ascending
    sorted_options = sorted(funding_options, key=lambda x: x['Cost'])

    for option in sorted_options:
        if remaining_need <= 0:
            break
        allocated = min(option['Available'], remaining_need)
        funding_allocation[option['Source']] = allocated
        total_cost += allocated * option['Cost']
        remaining_need -= allocated

    return {
        'FundingAllocation': funding_allocation,
        'TotalCost': total_cost,
        'UnfundedAmount': remaining_need if remaining_need > 0 else 0
    }`,
        params: ["current_liquidity: float", "funding_options: list"]
      }
    ]
  },
  { 
    name: "Treasury ALM Risk Controller", 
    description: "Oversees treasury operations and ALM to maintain stability", 
    agent_types: ["Financial Services & Insurance"], 
    slug: "treasury-alm-risk-controller", 
    live: true,
    instructions: `
    Step 1: FX & Counterparty Risk Assessment
    - Input: Cash positions with currency and counterparty information, FX rates, and counterparty limits.
    - Knowledge: Reference treasury risk oversight rules for limits and compliance.
    - Tool: calculate_fx_counterparty_risk
    - Action: Calculate FX-adjusted exposure for each counterparty, detect limit breaches, and highlight risk concentrations.

    Step 2: ALM Metrics Calculation
    - Input: Balance sheet data (assets, liabilities, maturities, currencies) and interest rates.
    - Knowledge: Reference ALM policy & compliance rules to validate risk exposure and reporting standards.
    - Tool: calculate_alm_metrics
    - Action: Compute total assets, total liabilities, liquidity ratio, interest rate gap, and capital adequacy ratio.

    Step 3: Reporting & Recommendations
    - Input: Results from risk assessment and ALM metrics.
    - Action: Summarize exposures, key ALM metrics, and any breaches of policy or limits.
    - Provide recommendations to maintain financial equilibrium and compliance with ALM policy.
    `,
    knowledge_base: "Treasury_ALM_Risk_Controller.md",
    tools: [
      {
        name: "calculate_fx_counterparty_risk",
        code: `def calculate_fx_counterparty_risk(cash_positions: pd.DataFrame, fx_rates: dict, counterparty_limits: dict) -> pd.DataFrame:
    """
    Calculates FX exposure and counterparty risk for treasury operations.

    Parameters:
    - cash_positions: DataFrame with columns ['Date', 'Currency', 'Counterparty', 'Amount']
    - fx_rates: Dictionary with currency codes as keys and FX rate to base currency as values
    - counterparty_limits: Dictionary with counterparty names as keys and maximum allowed exposure as values

    Returns:
    - DataFrame with calculated exposures, FX-adjusted amounts, and limit breaches
    """
    df = cash_positions.copy()
    df['FX_Amount'] = df.apply(lambda x: x['Amount'] * fx_rates.get(x['Currency'], 1), axis=1)
    df['Limit'] = df['Counterparty'].apply(lambda c: counterparty_limits.get(c, float('inf')))
    df['LimitBreach'] = df['FX_Amount'] > df['Limit']
    return df[['Date', 'Currency', 'Counterparty', 'Amount', 'FX_Amount', 'Limit', 'LimitBreach']]`,
        params: ["cash_positions: DataFrame", "fx_rates: dict", "counterparty_limits: dict"]
      },
      {
        name: "calculate_alm_metrics",
        code: `def calculate_alm_metrics(balance_sheet: pd.DataFrame, interest_rates: dict) -> dict:
    """
    Calculates key ALM metrics including liquidity ratios, interest rate gaps, and capital adequacy.

    Parameters:
    - balance_sheet: DataFrame with columns ['Type','Amount','Maturity','Currency'] where Type = 'Asset' or 'Liability'
    - interest_rates: Dictionary with currency as key and current interest rate as value

    Returns:
    - Dictionary containing:
        - TotalAssets
        - TotalLiabilities
        - LiquidityRatio
        - InterestRateGap (Assets - Liabilities weighted by interest rate)
        - CapitalAdequacyRatio (simple approximation)
    """
    total_assets = balance_sheet[balance_sheet['Type']=='Asset']['Amount'].sum()
    total_liabilities = balance_sheet[balance_sheet['Type']=='Liability']['Amount'].sum()
    liquidity_ratio = total_assets / max(total_liabilities,1)  # Avoid division by zero
    
    def weighted_ir(row):
        rate = interest_rates.get(row['Currency'], 0)
        return row['Amount'] * rate * (1 if row['Type']=='Asset' else -1)
    
    interest_rate_gap = balance_sheet.apply(weighted_ir, axis=1).sum()
    capital = total_assets - total_liabilities
    capital_adequacy_ratio = capital / max(total_assets,1)
    
    return {
        'TotalAssets': total_assets,
        'TotalLiabilities': total_liabilities,
        'LiquidityRatio': liquidity_ratio,
        'InterestRateGap': interest_rate_gap,
        'CapitalAdequacyRatio': capital_adequacy_ratio
    }`,
        params: ["balance_sheet: DataFrame", "interest_rates: dict"]
      }
    ]
  },
  
  // Other Agents (NOT LIVE)
  { name: "Action Plan Prioritizer & Scheduler", description: "Intelligent Permit Sequencing and Project Milestone Planning.", agent_types: ["Public Sector & Defense"], slug: "action-plan-prioritizer-scheduler", live: false },
  { name: "Adverse/Stress Scenario Definition", description: "Adverse/stress scenario definition.", agent_types: ["Financial Services & Insurance"], slug: "adverse-stress-scenario-definition", live: false },
  { name: "AI-Assisted Climate Risk Stressing", description: "AI-enhanced climate scenario stressing for P&C portfolios.", agent_types: ["Financial Services & Insurance"], slug: "ai-assisted-climate-risk-stressing", live: false },
  { name: "AI Automated GHG Quantification and Regulatory Reportings", description: "Automated GHG quantification and reporting.", agent_types: ["Energy & Utilities"], slug: "ai-automated-ghg-quantification", live: false },
  { name: "AI Courts & Smart Justice Assistant System", description: "This multi-agent system serves as an AI copilot for judges, prosecutors, and defense attorneys, accelerating judicial processes while maintaining fairness and transparency.", agent_types: ["Compliance & Risk", "Corporate Functions"], slug: "ai-courts-smart-justice-assistant-system", live: false },
  { name: "AI-Powered Correlation Structure Calibration", description: "Dynamic ML calibration of cross-risk correlations and dependence.", agent_types: ["Financial Services & Insurance"], slug: "ai-powered-correlation-structure-calibration", live: false },
  { name: "AI-Powered Estate Management Assistant", description: "Automates estate and succession case Management with compliance alerts and advisor guidance.", agent_types: ["Financial Services & Insurance", "Industrial & Asset-Intensive Sectors", "Compliance & Risk"], slug: "ai-powered-estate-management-assistant", live: false },
  { name: "AI-Powered Reinsurance Market Intelligence", description: "AI-driven insights for reinsurance market intelligence.", agent_types: ["Financial Services & Insurance"], slug: "ai-powered-reinsurance-market-intelligence", live: false },
  { name: "Ancillary Airport Revenue Optimizer", description: "Airports are increasingly turning to non-aeronautical revenue to boost margins and reduce reliance on airline fees. This agent turns that strategy into action.", agent_types: ["Industrial & Asset-Intensive Sectors"], slug: "ancillary-airport-revenue-optimizer", live: false },
  { name: "Anti-Counterfeiting Agent", description: "Detect Counterfeit Risks.", agent_types: ["Retail, Consumer & Luxury", "Compliance & Risk"], slug: "anti-counterfeiting-agent", live: false },
  { name: "Assisted Vulnerability Analysis", description: "Assisted Vulnerability Analysis helps security teams prioritize patches and fixes based on business impact, not just CVSS.", agent_types: ["IT, Cyber & Data"], slug: "assisted-vulnerability-analysis", live: false },
  { name: "Audience Segmentation & Customization Agent", description: "Dual-Version Content Adaptation Engine.", agent_types: ["Corporate Functions", "Sales, Marketing & Customer"], slug: "audience-segmentation-customization-agent", live: false },
  { name: "Audit plan definition", description: "Annual audit plan topic prioritizer.", agent_types: ["Compliance & Risk"], slug: "audit-plan-definition", live: false },
  { name: "Augmented Data Exploration", description: "Uncover trends and correlations faster using AI-assisted exploration to accelerate insight discovery and improve decision-making.", agent_types: ["IT, Cyber & Data"], slug: "augmented-data-exploration", live: false },
  { name: "Automated Invoice Reviewer", description: "This agent streamlines end-to-end invoice validation by reviewing vendor invoices against contract terms, rate sheets, purchase orders, progress reports, timesheets, and deliverable milestones.", agent_types: ["Corporate Functions"], slug: "automated-invoice-reviewer", live: false },
  { name: "Automated Regulatory Compliance Review", description: "Automated compliance review for reinsurance documentation.", agent_types: ["Compliance & Risk"], slug: "automated-regulatory-compliance-review", live: false },
  { name: "Automated Reinsurance Bordereaux Reconciliation", description: "ML-based anomaly detection for reinsurance data.", agent_types: ["Financial Services & Insurance"], slug: "automated-reinsurance-bordereaux-reconciliation", live: false },
  { name: "Automated Report Generation", description: "Automatically generates dashboards and periodic reports to save time, standardize reporting, and improve communication across stakeholders.", agent_types: ["IT, Cyber & Data"], slug: "automated-report-generation", live: false },
  { name: "Automated Reporting and Visualization", description: "Automated narrative report generation from model outputs.", agent_types: ["Financial Services & Insurance"], slug: "automated-reporting-visualization", live: false },
  { name: "Automated Scenario Generation", description: "AI-driven scenario generation for insurance stress testing.", agent_types: ["Financial Services & Insurance"], slug: "automated-scenario-generation", live: false },
  { name: "Automated Treaty Review and Analysis", description: "LLM-powered treaty review summaries.", agent_types: ["Financial Services & Insurance"], slug: "automated-treaty-review-and-analysis", live: false },
  { name: "Bid and RFP Analyst", description: "Turn complex tenders into a clear action plan. Bid & RFP Analyst extracts what matters, flags risks, and accelerates compliant proposal drafting.", agent_types: ["Public Sector & Defense"], slug: "bid-and-rfp-analyst", live: false },
  { name: "Binary Engineering QA Agent", description: "Extracts key data from engineering drawings/specifications via OCR and automatically cross-validates it against your organization's Gold Standard formats, specs, and rules.", agent_types: ["IT, Cyber & Data"], slug: "binary-engineering-qa-agent", live: false },
  { name: "Biodiversity Credit Selection and Valuation Tool", description: "Biodiversity credit valuation and purchase shortlist.", agent_types: ["ESG"], slug: "biodiversity-credit-selection-valuation-tool", live: false },
  { name: "Biodiversity Impact Assessment", description: "Analyzes a company's full value chain to identify direct and indirect biodiversity impacts, then classifies and prioritizes them against TNFD, SBTN, and CSRD expectations.", agent_types: ["ESG", "Industrial & Asset-Intensive Sectors"], slug: "biodiversity-impact-assessment", live: false },
  { name: "Biodiversity Impact Assessment: Value Chain Breakdown & Analysis", description: "Biodiversity impacts across the full value chain.", agent_types: ["ESG"], slug: "biodiversity-impact-assessment-value-chain-breakdown-analysis", live: false },
  { name: "Biodiversity & Land Use Satellite Audit Agent", description: "Satellite-based biodiversity audit and land-use change detection.", agent_types: ["ESG"], slug: "biodiversity-landuse-satellite-audit", live: false },
  { name: "Campaign Content Generator", description: "Generates ready-to-review campaign content from structured briefs to accelerate execution and testing.", agent_types: ["Sales, Marketing & Customer"], slug: "campaign-content-generator", live: false },
  { name: "Care Diagnostic Agent", description: "Diagnose Product Repairs.", agent_types: ["Retail, Consumer & Luxury", "Sales, Marketing & Customer"], slug: "care-diagnostic-agent", live: false },
  { name: "Case Analysis & Precedent Matcher", description: "Analyzes legal case details and retrieves, ranks, and validates relevant precedent cases. Produces authority-aware recommendations and flags conflicts across applicable case law.", agent_types: ["Compliance & Risk", "Corporate Functions"], slug: "case-analysis-precedent-matcher", live: false },
  { name: "Catastrophe Risk Modeling Optimization", description: "Catastrophe risk simulations, ML-optimized.", agent_types: ["Compliance & Risk"], slug: "catastrophe-risk-modeling-optimization", live: false },
  { name: "CIR Validation", description: "CIR eligibility and novelty validation.", agent_types: ["Compliance & Risk"], slug: "aqs-cir-validation", live: false },
  { name: "City Data Aggregator", description: "Unifies real-time data from traffic, energy, social services, and security systems into a clean, consistent schema for downstream simulation and analytics. Produces validated, timestamped datasets plus data quality reports.", agent_types: ["Public Sector & Defense"], slug: "city-data-aggregator", live: false },
  { name: "Claim Extractor Agent - Automated Cosmetic Packaging Claims Knowledge Graph Generator", description: "The Claim Extractor Agent automates extraction and structuring of cosmetics marketing, scientific, and regulatory claims from packaging PDFs or images.", agent_types: ["Innovation, R&D & Product", "Retail, Consumer & Luxury"], slug: "cosmetic-claim-extractor", live: false },
  { name: "Claim Management Expert", description: "Front-Office Claims Routing and Settlement Expert.", agent_types: ["Financial Services & Insurance"], slug: "claim-management-expert", live: false },
  { name: "Claims Severity & Frequency Modeling (Reinsurance P&C)", description: "Predict P&C claim frequency and severity.", agent_types: ["Financial Services & Insurance"], slug: "reinsurance-pc-claims-severity-frequency-modeling", live: false },
  { name: "Climat Change Impact on City Life", description: "Identifies climate-vulnerable areas within a city by combining real-time web data with internal risk models.", agent_types: ["Public Sector & Defense", "ESG", "Financial Services & Insurance"], slug: "climate-change-impact-on-city-life", live: false },
  { name: "Climate-Resilient Infrastructure Planning Tool", description: "Climate-resilient infrastructure planning.", agent_types: ["ESG"], slug: "climate-resilient-infrastructure-planning-tool", live: false },
  { name: "Coastal Erosion and Preservation Alert System", description: "Coastal erosion hotspots alerting and guidance.", agent_types: ["Public Sector & Defense"], slug: "coastal-erosion-preservation-alert-system", live: false },
  { name: "Code and Documentation Correspondence Mapper", description: "Code-to-documentation traceability mapper.", agent_types: ["Financial Services & Insurance"], slug: "code-doc-correspondence-mapper", live: false },
  { name: "Code Migration", description: "Cross-language code translation with output equivalence.", agent_types: ["Financial Services & Insurance"], slug: "code-migration", live: false },
  { name: "Code Review (R / Python / SAS)", description: "Code quality review assistant.", agent_types: ["IT, Cyber & Data"], slug: "code-review-r-python-sas", live: false },
  { name: "Competitors Benchmark Analysis", description: "Competitor disclosure benchmark for FS positioning.", agent_types: ["Financial Services & Insurance"], slug: "competitors-benchmark-analysis", live: false },
  { name: "Complexity & Risk Analyzer", description: "Analyzes geographic project zones across regulatory, stakeholder, and environmental dimensions to quantify complexity, predict risks, and prioritize mitigation actions.", agent_types: ["Public Sector & Defense", "Financial Services & Insurance"], slug: "complexity-risk-analyzer", live: false },
  { name: "Compliance Assistant for Cross Border Interconnector Operations", description: "Monitors regulatory and contractual changes affecting cross-border interconnector operations and translates them into clear, actionable compliance impacts. Flags risks, inconsistencies, and missing clauses.", agent_types: ["Compliance & Risk", "Corporate Functions"], slug: "compliance-assistant-for-cross-border-interconnector-operations", live: false },
  { name: "Concession Contract Intelligence Agent", description: "Analyzes concession contracts across jurisdictions to detect divergent clauses, map legal/operational risks, and surface relevant jurisprudence.", agent_types: ["Energy & Utilities"], slug: "concession-contract-intelligence-agent", live: false },
  { name: "Content Strategy & Outline Agent", description: "Transforms aggregated quarterly business data into a structured townhall presentation plan, including a ~20-slide storyline, executive talking points, and speaker notes.", agent_types: ["Corporate Functions"], slug: "content-strategy-outline-agent", live: false },
  { name: "Control Room Assistant", description: "An AI overlay for grid operations that monitors AEMS/ADMS signals in real time, detects anomalies, and provides alerts and recommendations while keeping human oversight central.", agent_types: ["Energy & Utilities"], slug: "control-room-assistant", live: false },
  { name: "Controls on publication based on past papers", description: "Pre-publication alignment and novelty checker.", agent_types: ["Compliance & Risk"], slug: "controls-publication-past-papers", live: false },
  { name: "Conversational Trip Planner & Booking Assistant", description: "A conversational travel agent that gathers preferences, searches real-time flights and hotels, and produces clear bundled itinerary options.", agent_types: ["Sales, Marketing & Customer", "Industrial & Asset-Intensive Sectors"], slug: "conversational-trip-planner-booking-assistant", live: false },
  { name: "CreativeFlow AI – Intelligent Creative Communications Agent", description: "Generates brand-compliant, channel-specific marketing content with personalization and built-in A/B variants, then routes for human approval when required.", agent_types: ["Sales, Marketing & Customer"], slug: "creativeflow-ai-intelligent-creative-communications-agent", live: false },
  { name: "Creative Inspiration Agent", description: "An internal creative ideation agent that helps designers explore directions while preserving house brand DNA, aesthetic codes, and material constraints.", agent_types: ["Retail, Consumer & Luxury", "Corporate Functions", "Sales, Marketing & Customer"], slug: "creative-inspiration-agent", live: false },
  { name: "Customer Centric Circular Experiences", description: "Evidence-based insights for circular customer engagement.", agent_types: ["Retail, Consumer & Luxury"], slug: "customer-centric-circular-experiences", live: false },
  { name: "Customer Segmentation Designer", description: "Transforms CRM exports into clear customer segments and personas that teams can use for targeting, personalization, and journey design.", agent_types: ["Sales, Marketing & Customer"], slug: "customer-segmentation-designer", live: false },
  { name: "Customer Service Agent", description: "Deflect L1 Contacts, Resolve Bookings/Cancellations, 24/7 Multilingual Support.", agent_types: ["Sales, Marketing & Customer", "Industrial & Asset-Intensive Sectors", "Retail, Consumer & Luxury"], slug: "customer-service-agent", live: false },
  { name: "Data Aggregation & Analysis Agent", description: "Intelligent Data Collection & Synthesis Engine.", agent_types: ["Corporate Functions", "IT, Cyber & Data"], slug: "data-aggregation-analysis-agent", live: false },
  { name: "Data Integration & Analysis Agent", description: "Multi-source performance data integration and KPI analytics.", agent_types: ["IT, Cyber & Data"], slug: "data-integration-analysis-agent", live: false },
  { name: "Data lineage & dictionary", description: "Data lineage and dictionary automation.", agent_types: ["Financial Services & Insurance"], slug: "data-lineage-dictionary", live: false },
  { name: "Data Quality", description: "Automated data-quality checks with HITL.", agent_types: ["IT, Cyber & Data"], slug: "data-quality", live: false },
  { name: "Data Quality Agent", description: "Solvency II Data Dictionary Creation from Excel.", agent_types: ["IT, Cyber & Data", "Compliance & Risk"], slug: "data-quality-agent", live: false },
  { name: "Data Quality Assurance Agent for Interconnector Operations", description: "Continuously detects data quality issues across operational datasets, APIs, and PDFs, then explains root causes and recommends corrective actions.", agent_types: ["IT, Cyber & Data"], slug: "data-quality-assurance-agent-for-interconnector-operations", live: false },
  { name: "Defense Recruitment Orchestrator", description: "Hire faster without compromising standards. Defense Recruitment Orchestrator prioritizes candidates, automates compliant engagement, and supports equitable, secure recruitment decisions.", agent_types: ["Public Sector & Defense"], slug: "defense-recruitment-orchestrator", live: false },
  { name: "Digital Twin Simulator", description: "Runs predictive simulations across interconnected city systems to compare scenarios, quantify confidence, and support policy and planning decisions.", agent_types: ["Public Sector & Defense", "Energy & Utilities", "Financial Services & Insurance"], slug: "digital-twin-simulator", live: false },
  { name: "Documentary Fraud Analyst", description: "Extensive Assessment on Documentary Fraud.", agent_types: ["Financial Services & Insurance", "Compliance & Risk"], slug: "documentary-fraud-analyst", live: false },
  { name: "Documentation Evolution Analysis", description: "Documentation-to-code/model change analysis.", agent_types: ["Financial Services & Insurance"], slug: "documentation-evolution-analysis", live: false },
  { name: "Documentation Quality", description: "Documentation quality benchmarker.", agent_types: ["Financial Services & Insurance"], slug: "documentation-quality", live: false },
  { name: "Document Generator & Template Manager", description: "Automated Permit Document Generation and Compliance Guide Creation.", agent_types: ["Compliance & Risk", "Public Sector & Defense"], slug: "document-generator-template-manager", live: false },
  { name: "Document Processing Agent", description: "Accelerates NPA documentation by extracting, drafting, summarizing, and validating cross-document consistency. Delivers standardized, submission-ready NPA packs with executive summaries.", agent_types: ["Corporate Functions"], slug: "npa-document-processing-agent", live: false },
  { name: "E-Fuel Model Sizing", description: "Optimizing E-Fuels Asset Sizing and Dispatch for Lowest‑Cost Production.", agent_types: ["ESG", "Energy & Utilities"], slug: "e-fuel-model-sizing", live: false },
  { name: "Energy Consumption Optimization Agent", description: "Automated Plant Energy Optimizer for Cost Reduction and Sustainability Performance.", agent_types: ["ESG", "Energy & Utilities"], slug: "energy-consumption-optimization-agent", live: false },
  { name: "Enterprise Knowledge Assistant", description: "Intelligent Internal Knowledge Hub for Enterprise Policy & Process Discovery.", agent_types: ["Corporate Functions"], slug: "enterprise-knowledge-assistant", live: false },
  { name: "Environmental Policy Impact Simulator", description: "Analyzes a company's context and constraints to identify, assess, and prioritize financially viable sustainability initiatives.", agent_types: ["ESG"], slug: "environmental-policy-impact-simulator", live: false },
  { name: "Estimation of the Future Sales of Gas Stations", description: "This agent helps fuel station operators and energy planners anticipate the future of road-based energy demand across a national network of stations.", agent_types: ["ESG", "Energy & Utilities"], slug: "estimation-of-future-gas-station-sales", live: false },
  { name: "Excellence Foresight Agent - AI-Powered Formula Stability Prediction & Intelligent Reformulation Engine", description: "ExcellenceForesight is an AI agent designed to revolutionize quality management in the cosmetics industry by predicting formula stability with 90% accuracy.", agent_types: ["Innovation, R&D & Product", "Retail, Consumer & Luxury", "Life Sciences & Healthcare"], slug: "excellence-foresight-agent", live: false },
  { name: "Excellence Foresight & Patent Optimization Agent (EFPOA)", description: "Assess IP risks in formulas with patent-aware AI scanning.", agent_types: ["Compliance & Risk", "Innovation, R&D & Product", "Life Sciences & Healthcare"], slug: "formula-ip-risk-scan", live: false },
  { name: "Excel Spreadsheet Review", description: "Automated Excel audit with documented findings and HITL validation.", agent_types: ["IT, Cyber & Data"], slug: "excel-spreadsheet-review", live: false },
  { name: "Fast Color", description: "Fast Color helps hair coloring companies achieve accurate colors on the first try.", agent_types: ["Innovation, R&D & Product"], slug: "fast-color", live: false },
  { name: "Field Operator Guidance Agent", description: "A conversational copilot for frontline operators that delivers real-time, step-by-step instructions from approved safety and operating procedures.", agent_types: ["Energy & Utilities", "Compliance & Risk"], slug: "field-operator-guidance-agent", live: false },
  { name: "Financial Analyst - Text-to-Insight from Quantitative Data", description: "Analyze financial accounts and controls with smart business interpretation.", agent_types: ["Financial Services & Insurance"], slug: "account-analysis-assistant", live: false },
  { name: "FinOps Navigator", description: "Cloud spend forecasting and anomaly guardrails.", agent_types: ["IT, Cyber & Data"], slug: "finops-navigator", live: false },
  { name: "Fleet Maintenance Planification", description: "Automates maintenance decision-making for transport operators (buses, trams, trucks, depot equipment) using sensor data + fault logs.", agent_types: ["Industrial & Asset-Intensive Sectors"], slug: "fleet-maintenance-planification", live: false },
  { name: "Flight Rebooking Agent", description: "Autonomously rebooks disrupted airline travelers by collecting key trip details, finding eligible alternatives in real time, and issuing updated ticketing and boarding passes.", agent_types: ["Retail, Consumer & Luxury", "Industrial & Asset-Intensive Sectors", "Sales, Marketing & Customer"], slug: "flight-rebooking-agent", live: false },
  { name: "Forecast & Sales Tactical Agent with AI", description: "Intelligent Demand & Sales Forecasting with Dynamic Pricing Optimization.", agent_types: ["Corporate Functions", "Retail, Consumer & Luxury"], slug: "forecast-sales-tactical-agent-with-ai", live: false },
  { name: "Formula Optimization Agent - Bayesian DOE Optimizer", description: "Intelligent Design of Experiments Accelerator for Cosmetics R&D.", agent_types: ["Innovation, R&D & Product", "Retail, Consumer & Luxury", "Life Sciences & Healthcare"], slug: "formula-optimization-agent-bayesian-doe-optimizer", live: false },
  { name: "Formula Process Data Recovery Agent (FPDR Agent)", description: "Converts unstructured formulation process records into structured, expert-validated training data for the Formula Foundation Model (FFM).", agent_types: ["Innovation, R&D & Product", "Retail, Consumer & Luxury", "Life Sciences & Healthcare"], slug: "formula-process-data-recovery-agent", live: false },
  { name: "Freedom to Operate (FTO) Patent Analyzer", description: "The FTO Agent automates Freedom to Operate analysis by comparing product formulas against patent claims using RAG and semantic matching.", agent_types: ["Innovation, R&D & Product", "Retail, Consumer & Luxury", "Life Sciences & Healthcare"], slug: "patent-fto-agent", live: false },
  { name: "FRTB CIU Classifier", description: "Prudential Classifier According to FRTB Rules Based on CIU Mandate.", agent_types: ["Financial Services & Insurance", "Compliance & Risk"], slug: "frtb-ciu-classifier", live: false },
  { name: "Funding Program Finder", description: "Identifies relevant public funding programs to support corporate decarbonization initiatives.", agent_types: ["ESG"], slug: "funding-program-finder", live: false },
  { name: "Funding Program Scraper", description: "Funding and stimulus finder for decarbonization.", agent_types: ["ESG"], slug: "funding-program-scraper", live: false },
  { name: "Gantt Chart Generator - Professional Project Visualization Engine", description: "Excel-Based Gantt Chart Creation with Interactive Dashboards.", agent_types: ["Corporate Functions"], slug: "gantt-chart-generator-professional-project-visualization-engine", live: false },
  { name: "GenAI Call Center Assistant", description: "Intelligent Real-Time Support for Tourisms & Hospitality Plateforms.", agent_types: ["Sales, Marketing & Customer", "Financial Services & Insurance"], slug: "genai-call-center-assistant", live: false },
  { name: "GenAI Risk Scenario Narrative Generator", description: "Executive- and regulator-ready narratives for stress testing results.", agent_types: ["Financial Services & Insurance"], slug: "genai-risk-scenario-narrative-generator", live: false },
  { name: "GenIA for Land Management", description: "Biodiversity-focused land management options.", agent_types: ["Public Sector & Defense"], slug: "genia-land-management-biodiversity", live: false },
  { name: "Governance & Stakeholder Approval Support Agent", description: "Synthesizes cross-functional inputs into committee-ready materials tailored to NPAC, Risk, Compliance, and executives. Captures decisions, conditions, and actions to ensure traceability and faster approvals.", agent_types: ["Corporate Functions"], slug: "npa-governance-stakeholder-approval-support-agent", live: false },
  { name: "Green Investment/Risk Analysis", description: "Climate risk quantification for investments and underwriting.", agent_types: ["Financial Services & Insurance"], slug: "green-investment-risk-analysis", live: false },
  { name: "Grid Connection Automation Agent", description: "Automate Compliance and Permitting for New Grid Connections.", agent_types: ["Energy & Utilities"], slug: "grid-connection-automation-agent", live: false },
  { name: "Grid Connection Prioritising Agent", description: "Grid Connection Study Priority Manager.", agent_types: ["Energy & Utilities"], slug: "grid-connection-prioritising-agent", live: false },
  { name: "HSE Policy Alignment Review Agent", description: "Evaluates contractor HSE documentation against operator requirements and regulatory standards to detect gaps, rate severity, and generate corrective recommendations.", agent_types: ["Compliance & Risk"], slug: "hse-policy-alignment-review-agent", live: false },
  { name: "IA for Cities", description: "City resource optimization for smarter services.", agent_types: ["Public Sector & Defense"], slug: "ia-for-cities", live: false },
  { name: "Ingredient Screener", description: "Transform cosmetics compliance by turning complex regulations into actionable insights.", agent_types: ["Retail, Consumer & Luxury", "Innovation, R&D & Product", "Life Sciences & Healthcare"], slug: "ingredient-screener", live: false },
];

// Group agents by category
const agentsByCategory: { [key: string]: Agent[] } = {};

rawAgentsData.forEach(agent => {
  agent.agent_types.forEach(category => {
    if (!agentsByCategory[category]) {
      agentsByCategory[category] = [];
    }
    agentsByCategory[category].push({
      title: agent.name,
      description: agent.description,
      tags: agent.agent_types,
      count: agent.agent_types.join(", "),
      live: agent.live,
      href: `/agents/${agent.slug}`,
      image: { src: DEFAULT_IMAGE, alt: agent.name },
      slug: agent.slug,
      instructions: agent.instructions,
      knowledge_base: agent.knowledge_base,
      tools: agent.tools,
      sample_input: agent.sample_input
    });
  });
});

// Also add to "All Agents"
const allAgents: Agent[] = rawAgentsData.map(agent => ({
  title: agent.name,
  description: agent.description,
  tags: agent.agent_types,
  count: agent.agent_types.join(", "),
  live: agent.live,
  href: `/agents/${agent.slug}`,
  image: { src: DEFAULT_IMAGE, alt: agent.name },
  slug: agent.slug,
  instructions: agent.instructions,
  knowledge_base: agent.knowledge_base,
  tools: agent.tools,
  sample_input: agent.sample_input
}));

export const agentsData: AgentCategory[] = [
  {
    id: "all-agents",
    label: "All Agents",
    content: {
      title: "All AI Agents",
      description: "Discover our AI agents, designed to address your specific business challenges. Enriched by over 25 years of industry expertise.",
      categories: [
        {
          title: "All Agents",
          items: allAgents
        }
      ]
    }
  },
  {
    id: "financial-services",
    label: "Financial Services & Insurance",
    content: {
      title: "Financial Services & Insurance Agents",
      description: "Specialized AI agents for banking, insurance, and financial services operations.",
      categories: [
        {
          title: "Financial Services & Insurance",
          items: agentsByCategory["Financial Services & Insurance"] || []
        }
      ]
    }
  },
  {
    id: "energy-utilities",
    label: "Energy & Utilities",
    content: {
      title: "Energy & Utilities Agents",
      description: "AI agents designed for energy production, distribution, and utilities management.",
      categories: [
        {
          title: "Energy & Utilities",
          items: agentsByCategory["Energy & Utilities"] || []
        }
      ]
    }
  },
  {
    id: "public-sector",
    label: "Public Sector & Defense",
    content: {
      title: "Public Sector & Defense Agents",
      description: "AI solutions for government, defense, and public administration.",
      categories: [
        {
          title: "Public Sector & Defense",
          items: agentsByCategory["Public Sector & Defense"] || []
        }
      ]
    }
  },
  {
    id: "life-sciences",
    label: "Life Sciences & Healthcare",
    content: {
      title: "Life Sciences & Healthcare Agents",
      description: "AI agents for healthcare, pharmaceutical, and life sciences industries.",
      categories: [
        {
          title: "Life Sciences & Healthcare",
          items: agentsByCategory["Life Sciences & Healthcare"] || []
        }
      ]
    }
  },
  {
    id: "retail-consumer",
    label: "Retail, Consumer & Luxury",
    content: {
      title: "Retail, Consumer & Luxury Agents",
      description: "AI agents for retail operations, consumer goods, and luxury brands.",
      categories: [
        {
          title: "Retail, Consumer & Luxury",
          items: agentsByCategory["Retail, Consumer & Luxury"] || []
        }
      ]
    }
  },
  {
    id: "industrial",
    label: "Industrial & Asset-Intensive Sectors",
    content: {
      title: "Industrial & Asset-Intensive Agents",
      description: "AI solutions for manufacturing, infrastructure, and asset-heavy industries.",
      categories: [
        {
          title: "Industrial & Asset-Intensive Sectors",
          items: agentsByCategory["Industrial & Asset-Intensive Sectors"] || []
        }
      ]
    }
  },
  {
    id: "compliance-risk",
    label: "Compliance & Risk",
    content: {
      title: "Compliance & Risk Agents",
      description: "AI agents for regulatory compliance, risk management, and governance.",
      categories: [
        {
          title: "Compliance & Risk",
          items: agentsByCategory["Compliance & Risk"] || []
        }
      ]
    }
  },
  {
    id: "corporate-functions",
    label: "Corporate Functions",
    content: {
      title: "Corporate Functions Agents",
      description: "AI agents for HR, finance, legal, and general corporate operations.",
      categories: [
        {
          title: "Corporate Functions",
          items: agentsByCategory["Corporate Functions"] || []
        }
      ]
    }
  },
  {
    id: "sales-marketing",
    label: "Sales, Marketing & Customer",
    content: {
      title: "Sales, Marketing & Customer Agents",
      description: "AI agents for sales enablement, marketing automation, and customer experience.",
      categories: [
        {
          title: "Sales, Marketing & Customer",
          items: agentsByCategory["Sales, Marketing & Customer"] || []
        }
      ]
    }
  },
  {
    id: "innovation-rd",
    label: "Innovation, R&D & Product",
    content: {
      title: "Innovation, R&D & Product Agents",
      description: "AI agents for research, development, and product innovation.",
      categories: [
        {
          title: "Innovation, R&D & Product",
          items: agentsByCategory["Innovation, R&D & Product"] || []
        }
      ]
    }
  },
  {
    id: "it-cyber",
    label: "IT, Cyber & Data",
    content: {
      title: "IT, Cyber & Data Agents",
      description: "Cybersecurity, IT operations, and data management AI agents.",
      categories: [
        {
          title: "IT, Cyber & Data",
          items: agentsByCategory["IT, Cyber & Data"] || []
        }
      ]
    }
  },
  {
    id: "esg",
    label: "ESG",
    content: {
      title: "ESG Agents",
      description: "AI agents for Environmental, Social, and Governance initiatives.",
      categories: [
        {
          title: "ESG",
          items: agentsByCategory["ESG"] || []
        }
      ]
    }
  }
];

// Helper function to get agent details by slug
export const getAgentBySlug = (slug: string): Agent | undefined => {
  for (const category of agentsData) {
    for (const subCategory of category.content.categories) {
      const agent = subCategory.items.find(item => item.slug === slug);
      if (agent) return agent;
    }
  }
  return undefined;
};

// Helper function to get all agents with their categories
export const getAllAgentsFlat = (): Agent[] => {
  return allAgents;
};
