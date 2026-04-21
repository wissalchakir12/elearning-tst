"""
Real Estate Agent Configuration
"""

import logging

logger = logging.getLogger(__name__)

# Import all module teams
try:
    from modules.property_management_module import PropertyManagementTeam
    PROPERTY_MANAGEMENT_AVAILABLE = True
except ImportError as e:
    logger.warning(f"PropertyManagementModule not available: {e}")
    PROPERTY_MANAGEMENT_AVAILABLE = False

try:
    from modules.property_valuation_module import PropertyValuationTeam
    PROPERTY_VALUATION_AVAILABLE = True
except ImportError as e:
    logger.warning(f"PropertyValuationModule not available: {e}")
    PROPERTY_VALUATION_AVAILABLE = False

try:
    from modules.client_relations_module import ClientRelationsTeam
    CLIENT_RELATIONS_AVAILABLE = True
except ImportError as e:
    logger.warning(f"ClientRelationsModule not available: {e}")
    CLIENT_RELATIONS_AVAILABLE = False

try:
    from modules.transaction_management_module import TransactionManagementTeam
    TRANSACTION_MANAGEMENT_AVAILABLE = True
except ImportError as e:
    logger.warning(f"TransactionManagementModule not available: {e}")
    TRANSACTION_MANAGEMENT_AVAILABLE = False

try:
    from modules.legal_compliance_module import LegalComplianceTeam
    LEGAL_COMPLIANCE_AVAILABLE = True
except ImportError as e:
    logger.warning(f"LegalComplianceModule not available: {e}")
    LEGAL_COMPLIANCE_AVAILABLE = False


# Module definitions for frontend
MODULES = []

if PROPERTY_MANAGEMENT_AVAILABLE:
    MODULES.append({
        'key': 'property_management',
        'name': 'Property Management',
        'description': 'Portfolio management, rent optimization, maintenance, inspection, and tenant experience'
    })

if PROPERTY_VALUATION_AVAILABLE:
    MODULES.append({
        'key': 'property_valuation',
        'name': 'Property Valuation',
        'description': 'Market analysis, property value estimation, and trend forecasting'
    })

if CLIENT_RELATIONS_AVAILABLE:
    MODULES.append({
        'key': 'client_relations',
        'name': 'Client Relations & Services',
        'description': 'Client communication, market updates, referrals, satisfaction, concierge, and analytics'
    })

if TRANSACTION_MANAGEMENT_AVAILABLE:
    MODULES.append({
        'key': 'transaction_management',
        'name': 'Transaction Management',
        'description': 'Paperwork validation, inspections, closing, settlement, title & escrow, and compliance'
    })

if LEGAL_COMPLIANCE_AVAILABLE:
    MODULES.append({
        'key': 'legal_compliance',
        'name': 'Legal & Compliance',
        'description': 'Document compliance, Fair Housing review, contract analysis, and environmental compliance'
    })


# Manager registry
MANAGER_REGISTRY = {}

if PROPERTY_MANAGEMENT_AVAILABLE:
    try:
        MANAGER_REGISTRY['property_management'] = PropertyManagementTeam
        logger.info("✓ Property Management Team registered")
    except Exception as e:
        logger.error(f"Failed to register Property Management Team: {e}")

if PROPERTY_VALUATION_AVAILABLE:
    try:
        MANAGER_REGISTRY['property_valuation'] = PropertyValuationTeam
        logger.info("✓ Property Valuation Team registered")
    except Exception as e:
        logger.error(f"Failed to register Property Valuation Team: {e}")

if CLIENT_RELATIONS_AVAILABLE:
    try:
        MANAGER_REGISTRY['client_relations'] = ClientRelationsTeam
        logger.info("✓ Client Relations Team registered")
    except Exception as e:
        logger.error(f"Failed to register Client Relations Team: {e}")

if TRANSACTION_MANAGEMENT_AVAILABLE:
    try:
        MANAGER_REGISTRY['transaction_management'] = TransactionManagementTeam
        logger.info("✓ Transaction Management Team registered")
    except Exception as e:
        logger.error(f"Failed to register Transaction Management Team: {e}")

if LEGAL_COMPLIANCE_AVAILABLE:
    try:
        MANAGER_REGISTRY['legal_compliance'] = LegalComplianceTeam
        logger.info("✓ Legal & Compliance Team registered")
    except Exception as e:
        logger.error(f"Failed to register Legal & Compliance Team: {e}")


# Module requirements
MODULE_REQUIREMENTS = {}

if PROPERTY_MANAGEMENT_AVAILABLE:
    MODULE_REQUIREMENTS['property_management'] = {
        'required_keys': ['openai'],
        'capabilities': ['portfolio_management', 'rent_optimization', 'maintenance', 'inspection', 'tenant_experience']
    }

if PROPERTY_VALUATION_AVAILABLE:
    MODULE_REQUIREMENTS['property_valuation'] = {
        'required_keys': ['openai'],
        'capabilities': ['market_analysis', 'property_valuation', 'trend_forecasting']
    }

if CLIENT_RELATIONS_AVAILABLE:
    MODULE_REQUIREMENTS['client_relations'] = {
        'required_keys': ['openai'],
        'capabilities': ['client_communication', 'market_updates', 'referrals', 'satisfaction', 'concierge', 'analytics']
    }

if TRANSACTION_MANAGEMENT_AVAILABLE:
    MODULE_REQUIREMENTS['transaction_management'] = {
        'required_keys': ['openai'],
        'capabilities': ['paperwork_validation', 'inspections', 'closing', 'settlement', 'title_escrow', 'compliance']
    }

if LEGAL_COMPLIANCE_AVAILABLE:
    MODULE_REQUIREMENTS['legal_compliance'] = {
        'required_keys': ['openai'],
        'capabilities': ['document_compliance', 'fair_housing', 'contract_review', 'environmental_compliance']
    }


logger.info(f"Real Estate Agent Configuration: {len(MANAGER_REGISTRY)} modules registered")
