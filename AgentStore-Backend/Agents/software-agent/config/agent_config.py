"""
Software Agent Configuration
Defines available modules and their agent/team instances.
"""

import logging

logger = logging.getLogger(__name__)

# Import all module teams
try:
    from modules.code_quality_module import CodeQualityTeam
    CODE_QUALITY_AVAILABLE = True
except ImportError as e:
    logger.warning(f"CodeQualityModule not available: {e}")
    CODE_QUALITY_AVAILABLE = False

try:
    from modules.devops_module import DevOpsTeam
    DEVOPS_AVAILABLE = True
except ImportError as e:
    logger.warning(f"DevOpsModule not available: {e}")
    DEVOPS_AVAILABLE = False

try:
    from modules.documentation_module import DocumentationTeam
    DOCUMENTATION_AVAILABLE = True
except ImportError as e:
    logger.warning(f"DocumentationModule not available: {e}")
    DOCUMENTATION_AVAILABLE = False

try:
    from modules.project_management_module import ProjectManagementTeam
    PROJECT_MANAGEMENT_AVAILABLE = True
except ImportError as e:
    logger.warning(f"ProjectManagementModule not available: {e}")
    PROJECT_MANAGEMENT_AVAILABLE = False

try:
    from modules.security_module import SecurityTeam
    SECURITY_AVAILABLE = True
except ImportError as e:
    logger.warning(f"SecurityModule not available: {e}")
    SECURITY_AVAILABLE = False

try:
    from modules.testing_module import TestingTeam
    TESTING_AVAILABLE = True
except ImportError as e:
    logger.warning(f"TestingModule not available: {e}")
    TESTING_AVAILABLE = False


# Module definitions for frontend
MODULES = []

if CODE_QUALITY_AVAILABLE:
    MODULES.append({
        'key': 'code_quality',
        'name': 'Code Quality',
        'description': 'Code review, bug detection, and standards enforcement'
    })

if DEVOPS_AVAILABLE:
    MODULES.append({
        'key': 'devops',
        'name': 'DevOps',
        'description': 'CI/CD pipeline orchestration, deployment management, and system monitoring'
    })

if DOCUMENTATION_AVAILABLE:
    MODULES.append({
        'key': 'documentation',
        'name': 'Documentation',
        'description': 'Documentation generation, wiki maintenance, and knowledge organization'
    })

if PROJECT_MANAGEMENT_AVAILABLE:
    MODULES.append({
        'key': 'project_management',
        'name': 'Project Management',
        'description': 'Sprint management, backlog grooming, and team coordination'
    })

if SECURITY_AVAILABLE:
    MODULES.append({
        'key': 'security',
        'name': 'Security',
        'description': 'Vulnerability scanning, compliance monitoring, and security auditing'
    })

if TESTING_AVAILABLE:
    MODULES.append({
        'key': 'testing',
        'name': 'Testing',
        'description': 'Test case generation, test execution, and quality assurance'
    })


# Manager registry
MANAGER_REGISTRY = {}

if CODE_QUALITY_AVAILABLE:
    try:
        MANAGER_REGISTRY['code_quality'] = CodeQualityTeam
        logger.info("✓ Code Quality Team registered")
    except Exception as e:
        logger.error(f"Failed to register Code Quality Team: {e}")

if DEVOPS_AVAILABLE:
    try:
        MANAGER_REGISTRY['devops'] = DevOpsTeam
        logger.info("✓ DevOps Team registered")
    except Exception as e:
        logger.error(f"Failed to register DevOps Team: {e}")

if DOCUMENTATION_AVAILABLE:
    try:
        MANAGER_REGISTRY['documentation'] = DocumentationTeam
        logger.info("✓ Documentation Team registered")
    except Exception as e:
        logger.error(f"Failed to register Documentation Team: {e}")

if PROJECT_MANAGEMENT_AVAILABLE:
    try:
        MANAGER_REGISTRY['project_management'] = ProjectManagementTeam
        logger.info("✓ Project Management Team registered")
    except Exception as e:
        logger.error(f"Failed to register Project Management Team: {e}")

if SECURITY_AVAILABLE:
    try:
        MANAGER_REGISTRY['security'] = SecurityTeam
        logger.info("✓ Security Team registered")
    except Exception as e:
        logger.error(f"Failed to register Security Team: {e}")

if TESTING_AVAILABLE:
    try:
        MANAGER_REGISTRY['testing'] = TestingTeam
        logger.info("✓ Testing Team registered")
    except Exception as e:
        logger.error(f"Failed to register Testing Team: {e}")


# Module requirements
MODULE_REQUIREMENTS = {}

if CODE_QUALITY_AVAILABLE:
    MODULE_REQUIREMENTS['code_quality'] = {
        'required_keys': ['openai'],
        'optional_keys': ['github', 'jira', 'sonarqube'],
        'capabilities': ['code_review', 'bug_detection', 'standards_enforcement', 'quality_metrics']
    }

if DEVOPS_AVAILABLE:
    MODULE_REQUIREMENTS['devops'] = {
        'required_keys': ['openai'],
        'optional_keys': ['github', 'gitlab', 'slack'],
        'capabilities': ['pipeline_orchestration', 'deployment_management', 'system_monitoring', 'ci_cd_automation']
    }

if DOCUMENTATION_AVAILABLE:
    MODULE_REQUIREMENTS['documentation'] = {
        'required_keys': ['openai'],
        'optional_keys': ['confluence', 'slack'],
        'capabilities': ['documentation_generation', 'wiki_maintenance', 'knowledge_organization', 'api_docs']
    }

if PROJECT_MANAGEMENT_AVAILABLE:
    MODULE_REQUIREMENTS['project_management'] = {
        'required_keys': ['openai'],
        'optional_keys': ['jira', 'slack'],
        'capabilities': ['sprint_management', 'backlog_grooming', 'team_coordination', 'capacity_planning']
    }

if SECURITY_AVAILABLE:
    MODULE_REQUIREMENTS['security'] = {
        'required_keys': ['openai'],
        'optional_keys': ['veracode', 'checkmarx', 'jira', 'slack'],
        'capabilities': ['vulnerability_scanning', 'compliance_monitoring', 'security_auditing', 'risk_assessment']
    }

if TESTING_AVAILABLE:
    MODULE_REQUIREMENTS['testing'] = {
        'required_keys': ['openai'],
        'optional_keys': ['jira', 'github', 'slack'],
        'capabilities': ['test_case_generation', 'test_execution', 'quality_assurance', 'visual_testing']
    }


logger.info(f"Software Agent Configuration: {len(MANAGER_REGISTRY)} modules registered")
