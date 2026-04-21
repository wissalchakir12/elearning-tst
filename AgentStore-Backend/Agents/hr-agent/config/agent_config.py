"""
HR Agent Configuration
Defines available modules and their agent/team instances.
"""

import logging
from modules.recruitment_module import HRManagerAgent
from modules.onboarding_module import OnboardingTeam
from modules.lnd_module import LnDTeam
from modules.performance_and_goals_module import PerformanceAndGoalsTeam
from modules.payroll_and_benefits_module import PayrollBenefitsComplianceManager
from modules.hr_support_module import HRSupportTeam
from modules.compliance_and_policy_module import ComplianceAndPolicyTeam
from modules.dei_module import DEITeam
from modules.feedback_module import FeedbackTeam
from modules.employee_relations_and_conflict_resolution_module import EmployeeRelationsAndConflictResolutionManager
from modules.wellbeing_and_employee_experience_module import WellbeingAndEmployeeExperienceTeam
from modules.workforce_planning_and_analytics_module import HRIntelligenceTeam
from modules.strategic_workforce_transformation_module import StrategicWorkforceTransformationTeam
from modules.offboarding_and_alumni_module import OffboardingAndAlumniManager

logger = logging.getLogger(__name__)

# ==============================================================================
# Module Definitions
# ==============================================================================

MODULES = [
    {
        'key': 'recruitment',
        'name': 'Recruitment Module',
        'description': 'Resume screening, interview scheduling, and candidate management'
    },
    {
        'key': 'onboarding',
        'name': 'Onboarding Module',
        'description': 'Personalized onboarding plans and company policy guidance for new hires'
    },
    {
        'key': 'lnd',
        'name': 'Learning & Development Module',
        'description': 'Personalized learning paths and employee skill development programs'
    },
    {
        'key': 'performance_and_goals',
        'name': 'Performance & Goals Module',
        'description': 'Performance reviews, OKR/KPI tracking, and career pathing guidance'
    },
    {
        'key': 'payroll_and_benefits',
        'name': 'Payroll & Benefits Module',
        'description': 'Payroll processing, benefits enrollment, and compliance management'
    },
    {
        'key': 'hr_support',
        'name': 'HR Support Module',
        'description': 'Employee ticket management and HR policy guidance'
    },
    {
        'key': 'compliance_and_policy',
        'name': 'Compliance & Policy Module',
        'description': 'Regulatory compliance, auditing, and HR policy advisory'
    },
    {
        'key': 'dei',
        'name': 'DEI Module',
        'description': 'Diversity analytics, bias detection, and inclusion engagement strategies'
    },
    {
        'key': 'feedback',
        'name': 'Feedback Module',
        'description': 'Employee survey analysis and engagement feedback processing'
    },
    {
        'key': 'employee_relations',
        'name': 'Employee Relations Module',
        'description': 'Conflict resolution, grievance management, and workplace culture insights'
    },
    {
        'key': 'wellbeing',
        'name': 'Wellbeing & Experience Module',
        'description': 'Employee wellness, work-life balance, and engagement advisory'
    },
    {
        'key': 'workforce_planning',
        'name': 'Workforce Planning Module',
        'description': 'People analytics, compensation benchmarking, and workforce forecasting'
    },
    {
        'key': 'strategic_transformation',
        'name': 'Strategic Transformation Module',
        'description': 'Organizational design, reskilling strategies, and future skills planning'
    },
    {
        'key': 'offboarding',
        'name': 'Offboarding & Alumni Module',
        'description': 'Exit interviews, knowledge transfer, and alumni relationship management'
    }
]

# ==============================================================================
# Manager Registry (Direct Agent/Team Instances)
# ==============================================================================
# NOTE: Agents are directly instantiated (not factory functions).
# The framework's BaseAgentService handles dynamic model swapping at runtime
# when clients provide modelConfig in their requests.

MANAGER_REGISTRY = {}

# Recruitment Module - Resume screening and interview scheduling
try:
    MANAGER_REGISTRY['recruitment'] = HRManagerAgent
    logger.info("✓ Recruitment Module registered")
except Exception as e:
    logger.error(f"Failed to register Recruitment Module: {e}")

# Onboarding Module - New hire onboarding plans and policies
try:
    MANAGER_REGISTRY['onboarding'] = OnboardingTeam
    logger.info("✓ Onboarding Module registered")
except Exception as e:
    logger.error(f"Failed to register Onboarding Module: {e}")

# Learning & Development Module - Personalized learning paths
try:
    MANAGER_REGISTRY['lnd'] = LnDTeam
    logger.info("✓ Learning & Development Module registered")
except Exception as e:
    logger.error(f"Failed to register Learning & Development Module: {e}")

# Performance & Goals Module - Performance reviews, OKRs, and career pathing
try:
    MANAGER_REGISTRY['performance_and_goals'] = PerformanceAndGoalsTeam
    logger.info("✓ Performance & Goals Module registered")
except Exception as e:
    logger.error(f"Failed to register Performance & Goals Module: {e}")

# Payroll & Benefits Module - Payroll and benefits management
try:
    MANAGER_REGISTRY['payroll_and_benefits'] = PayrollBenefitsComplianceManager
    logger.info("✓ Payroll & Benefits Module registered")
except Exception as e:
    logger.error(f"Failed to register Payroll & Benefits Module: {e}")

# HR Support Module - Ticket management and HR policy guidance
try:
    MANAGER_REGISTRY['hr_support'] = HRSupportTeam
    logger.info("✓ HR Support Module registered")
except Exception as e:
    logger.error(f"Failed to register HR Support Module: {e}")

# Compliance & Policy Module - Regulatory compliance and policy advisory
try:
    MANAGER_REGISTRY['compliance_and_policy'] = ComplianceAndPolicyTeam
    logger.info("✓ Compliance & Policy Module registered")
except Exception as e:
    logger.error(f"Failed to register Compliance & Policy Module: {e}")

# DEI Module - Diversity, equity, and inclusion initiatives
try:
    MANAGER_REGISTRY['dei'] = DEITeam
    logger.info("✓ DEI Module registered")
except Exception as e:
    logger.error(f"Failed to register DEI Module: {e}")

# Feedback Module - Employee survey and feedback analysis
try:
    MANAGER_REGISTRY['feedback'] = FeedbackTeam
    logger.info("✓ Feedback Module registered")
except Exception as e:
    logger.error(f"Failed to register Feedback Module: {e}")

# Employee Relations Module - Conflict resolution and culture insights
try:
    MANAGER_REGISTRY['employee_relations'] = EmployeeRelationsAndConflictResolutionManager
    logger.info("✓ Employee Relations Module registered")
except Exception as e:
    logger.error(f"Failed to register Employee Relations Module: {e}")

# Wellbeing & Experience Module - Employee wellness and engagement
try:
    MANAGER_REGISTRY['wellbeing'] = WellbeingAndEmployeeExperienceTeam
    logger.info("✓ Wellbeing & Experience Module registered")
except Exception as e:
    logger.error(f"Failed to register Wellbeing & Experience Module: {e}")

# Workforce Planning Module - People analytics and workforce forecasting
try:
    MANAGER_REGISTRY['workforce_planning'] = HRIntelligenceTeam
    logger.info("✓ Workforce Planning Module registered")
except Exception as e:
    logger.error(f"Failed to register Workforce Planning Module: {e}")

# Strategic Transformation Module - Organizational design and reskilling
try:
    MANAGER_REGISTRY['strategic_transformation'] = StrategicWorkforceTransformationTeam
    logger.info("✓ Strategic Transformation Module registered")
except Exception as e:
    logger.error(f"Failed to register Strategic Transformation Module: {e}")

# Offboarding & Alumni Module - Exit management and alumni relations
try:
    MANAGER_REGISTRY['offboarding'] = OffboardingAndAlumniManager
    logger.info("✓ Offboarding & Alumni Module registered")
except Exception as e:
    logger.error(f"Failed to register Offboarding & Alumni Module: {e}")

# ==============================================================================
# Module Requirements
# ==============================================================================

MODULE_REQUIREMENTS = {
    'recruitment': {
        'required_keys': ['openai'],
        'capabilities': ['resume_screening', 'interview_scheduling', 'candidate_management']
    },
    'onboarding': {
        'required_keys': ['openai'],
        'capabilities': ['onboarding_plans', 'policy_guidance', 'new_hire_support']
    },
    'lnd': {
        'required_keys': ['openai'],
        'capabilities': ['learning_paths', 'skill_development', 'training_recommendations']
    },
    'performance_and_goals': {
        'required_keys': ['openai'],
        'capabilities': ['performance_reviews', 'okr_tracking', 'career_pathing']
    },
    'payroll_and_benefits': {
        'required_keys': ['openai'],
        'capabilities': ['payroll_processing', 'benefits_enrollment', 'compliance']
    },
    'hr_support': {
        'required_keys': ['openai'],
        'capabilities': ['ticket_management', 'policy_guidance', 'hr_support']
    },
    'compliance_and_policy': {
        'required_keys': ['openai'],
        'capabilities': ['regulatory_compliance', 'auditing', 'policy_advisory']
    },
    'dei': {
        'required_keys': ['openai'],
        'capabilities': ['diversity_analytics', 'bias_detection', 'inclusion_engagement']
    },
    'feedback': {
        'required_keys': ['openai'],
        'capabilities': ['survey_analysis', 'feedback_processing', 'engagement_measurement']
    },
    'employee_relations': {
        'required_keys': ['openai'],
        'capabilities': ['conflict_resolution', 'grievance_management', 'culture_insights']
    },
    'wellbeing': {
        'required_keys': ['openai'],
        'capabilities': ['wellness_programs', 'work_life_balance', 'engagement_advisory']
    },
    'workforce_planning': {
        'required_keys': ['openai'],
        'capabilities': ['people_analytics', 'compensation_benchmarking', 'workforce_forecasting']
    },
    'strategic_transformation': {
        'required_keys': ['openai'],
        'capabilities': ['organizational_design', 'reskilling_strategy', 'future_skills']
    },
    'offboarding': {
        'required_keys': ['openai'],
        'capabilities': ['exit_interviews', 'knowledge_transfer', 'alumni_management']
    }
}
