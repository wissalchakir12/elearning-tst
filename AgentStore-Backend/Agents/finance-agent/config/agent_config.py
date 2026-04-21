"""
Finance Agent Configuration

Configure your finance agent service behavior here.
"""

# Agent service metadata
AGENT_TYPE = "finance"
AGENT_NAME = "Finance Agent"
QUEUE_NAME_ENV = "RABBITMQ_QUEUE"
DEFAULT_QUEUE = "finance_agent_queue"

# Module definitions - add your modules here
MODULES = [
    {"key": "alm", "name": "Asset-Liability Management Module"},
    {"key": "esg", "name": "Environmental, Social & Governance Module"},
    {"key": "consolidation", "name": "Consolidation Module"},
    {"key": "treasurer", "name": "Treasurer Module"},
    {"key": "reporting", "name": "Financial Reporting Module"},
    {"key": "tax_specialist", "name": "Tax Specialist Module"},
    {"key": "structural_risk", "name": "Structural Risk Analyst Module"},
    {"key": "ifrs17_solvency2", "name": "IFRS17 & Solvency2 Module"},
    {"key": "inventory_actuary", "name": "Inventory Actuary Module"},
    {"key": "product_design_life", "name": "Product Design Life Insurance Module"},
    {"key": "product_design_aging", "name": "Product Design Aging Module"},
    {"key": "life_health", "name": "Life & Health Module"},
    {"key": "isr_consultant", "name": "ISR Consultant Module"},
    {"key": "accountant", "name": "Accountant Module"},
    {"key": "accounting_controller", "name": "Accounting Controller Module"},
    {"key": "actuarial_modeling", "name": "Actuarial Modeling Module"},
    {"key": "analyst_fin_reporting", "name": "Analyst Financial Reporting & Ref Module"},
    {"key": "csrd_consultant", "name": "CSRD Consultant Module"},
    {"key": "forward_looking", "name": "Forward Looking Financial Actuarial Module"},
]

# Module-specific requirements
MODULE_REQUIREMENTS = {}

# Custom module hooks (OPTIONAL - rarely needed)
def get_module_hooks():
    """
    Return module-specific hooks for custom behavior.
    
    Returns:
        dict: Module key -> hook functions
    """
    hooks = {}
    return hooks


# Export all configuration
__all__ = [
    'AGENT_TYPE',
    'AGENT_NAME',
    'QUEUE_NAME_ENV',
    'DEFAULT_QUEUE',
    'MODULES',
    'MODULE_REQUIREMENTS',
    'get_module_hooks',
]
