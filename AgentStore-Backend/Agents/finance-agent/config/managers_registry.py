"""
Module Registry

Register all available agent modules here.
Each module exports a team or agent that can handle requests.
"""

import sys
sys.path.insert(0, '/app/shared')

import logging

logger = logging.getLogger(__name__)

# Dictionary to store module handlers
MANAGER_BY_MODULE = {}

# ==============================================================================
# Register ALM Module
# ==============================================================================

try:
    from modules.alm_module.teams.alm_team import alm_team
    alm_available = True
    logger.info("✓ Registered ALM Module")
except ImportError as e:
    logger.warning(f"ALM Module not available: {e}")
    alm_available = False

if alm_available:
    MANAGER_BY_MODULE['alm'] = alm_team

# ==============================================================================
# Register ESG Module
# ==============================================================================

try:
    from modules.esg_module.teams.esg_team import esg_team
    esg_available = True
    logger.info("✓ Registered ESG Module")
except ImportError as e:
    logger.warning(f"ESG Module not available: {e}")
    esg_available = False

if esg_available:
    MANAGER_BY_MODULE['esg'] = esg_team

# ==============================================================================
# Register Consolidation Module
# ==============================================================================

try:
    from modules.consolidation_module import consolidation_team
    MANAGER_BY_MODULE['consolidation'] = consolidation_team
    logger.info("✓ Registered Consolidation Module")
except ImportError as e:
    logger.warning(f"Consolidation Module not available: {e}")

# ==============================================================================
# Register Treasurer Module
# ==============================================================================

try:
    from modules.treasurer_module import treasurer_team
    MANAGER_BY_MODULE['treasurer'] = treasurer_team
    logger.info("✓ Registered Treasurer Module")
except ImportError as e:
    logger.warning(f"Treasurer Module not available: {e}")

# ==============================================================================
# Register Reporting Module
# ==============================================================================

try:
    from modules.reporting_module import reporting_team
    MANAGER_BY_MODULE['reporting'] = reporting_team
    logger.info("✓ Registered Reporting Module")
except ImportError as e:
    logger.warning(f"Reporting Module not available: {e}")

# ==============================================================================
# Register Tax Specialist Module
# ==============================================================================

try:
    from modules.tax_specialist_module import tax_specialist_team
    MANAGER_BY_MODULE['tax_specialist'] = tax_specialist_team
    logger.info("✓ Registered Tax Specialist Module")
except ImportError as e:
    logger.warning(f"Tax Specialist Module not available: {e}")

# ==============================================================================
# Register Structural Risk Analyst Module
# ==============================================================================

try:
    from modules.structural_risk_analyst_module import structural_risk_analyst_team
    MANAGER_BY_MODULE['structural_risk'] = structural_risk_analyst_team
    logger.info("✓ Registered Structural Risk Analyst Module")
except ImportError as e:
    logger.warning(f"Structural Risk Analyst Module not available: {e}")

# ==============================================================================
# Register IFRS17 & Solvency2 Module
# ==============================================================================

try:
    from modules.ifrs17_solvency2_module import ifrs17_sii_manager_team
    MANAGER_BY_MODULE['ifrs17_solvency2'] = ifrs17_sii_manager_team
    logger.info("✓ Registered IFRS17 & Solvency2 Module")
except ImportError as e:
    logger.warning(f"IFRS17 & Solvency2 Module not available: {e}")

# ==============================================================================
# Register Inventory Actuary Module
# ==============================================================================

try:
    from modules.inventory_actuary_module import inventory_actuary_manager_team
    MANAGER_BY_MODULE['inventory_actuary'] = inventory_actuary_manager_team
    logger.info("✓ Registered Inventory Actuary Module")
except ImportError as e:
    logger.warning(f"Inventory Actuary Module not available: {e}")

# ==============================================================================
# Register Product Design Life Insurance Module
# ==============================================================================

try:
    from modules.product_design_life_insurance_module import product_design_life_insurance_team
    MANAGER_BY_MODULE['product_design_life'] = product_design_life_insurance_team
    logger.info("✓ Registered Product Design Life Insurance Module")
except ImportError as e:
    logger.warning(f"Product Design Life Insurance Module not available: {e}")

# ==============================================================================
# Register Product Design Aging Module
# ==============================================================================

try:
    from modules.product_design_aging_module import product_design_aging_team
    MANAGER_BY_MODULE['product_design_aging'] = product_design_aging_team
    logger.info("✓ Registered Product Design Aging Module")
except ImportError as e:
    logger.warning(f"Product Design Aging Module not available: {e}")

# ==============================================================================
# Register Life & Health Module
# ==============================================================================

try:
    from modules.life_health_module import life_health_team
    MANAGER_BY_MODULE['life_health'] = life_health_team
    logger.info("✓ Registered Life & Health Module")
except ImportError as e:
    logger.warning(f"Life & Health Module not available: {e}")

# ==============================================================================
# Register ISR Consultant Module
# ==============================================================================

try:
    from modules.isr_consultant_module import isr_consultant_team
    MANAGER_BY_MODULE['isr_consultant'] = isr_consultant_team
    logger.info("✓ Registered ISR Consultant Module")
except ImportError as e:
    logger.warning(f"ISR Consultant Module not available: {e}")

# ==============================================================================
# Register Accountant Module
# ==============================================================================

try:
    from modules.accountant_module import accountant_team
    MANAGER_BY_MODULE['accountant'] = accountant_team
    logger.info("✓ Registered Accountant Module")
except ImportError as e:
    logger.warning(f"Accountant Module not available: {e}")

# ==============================================================================
# Register Accounting Controller Module
# ==============================================================================

try:
    from modules.accounting_controller_module import accounting_controller_team
    MANAGER_BY_MODULE['accounting_controller'] = accounting_controller_team
    logger.info("✓ Registered Accounting Controller Module")
except ImportError as e:
    logger.warning(f"Accounting Controller Module not available: {e}")

# ==============================================================================
# Register Actuarial Modeling Module
# ==============================================================================

try:
    from modules.actuarial_modeling_module import actuarial_modeling_team
    MANAGER_BY_MODULE['actuarial_modeling'] = actuarial_modeling_team
    logger.info("✓ Registered Actuarial Modeling Module")
except ImportError as e:
    logger.warning(f"Actuarial Modeling Module not available: {e}")

# ==============================================================================
# Register Analyst Financial Reporting Module
# ==============================================================================

try:
    from modules.analyst_fin_reporting_ref_module import analyst_fin_reporting_ref_team
    MANAGER_BY_MODULE['analyst_fin_reporting'] = analyst_fin_reporting_ref_team
    logger.info("✓ Registered Analyst Financial Reporting Module")
except ImportError as e:
    logger.warning(f"Analyst Financial Reporting Module not available: {e}")

# ==============================================================================
# Register CSRD Consultant Module
# ==============================================================================

try:
    from modules.csrd_consultant_module import csrd_consultant_team
    MANAGER_BY_MODULE['csrd_consultant'] = csrd_consultant_team
    logger.info("✓ Registered CSRD Consultant Module")
except ImportError as e:
    logger.warning(f"CSRD Consultant Module not available: {e}")

# ==============================================================================
# Register Forward Looking Financial Actuarial Module
# ==============================================================================

try:
    from modules.forward_looking_financial_actuarial_module import forward_looking_financial_actuarial_team
    MANAGER_BY_MODULE['forward_looking'] = forward_looking_financial_actuarial_team
    logger.info("✓ Registered Forward Looking Financial Actuarial Module")
except ImportError as e:
    logger.warning(f"Forward Looking Financial Actuarial Module not available: {e}")


logger.info(f"Finance Agent - Loaded {len(MANAGER_BY_MODULE)} modules: {list(MANAGER_BY_MODULE.keys())}")


__all__ = ['MANAGER_BY_MODULE']
