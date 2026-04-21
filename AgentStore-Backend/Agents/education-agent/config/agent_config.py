"""
Education Agent Configuration
Defines available modules and their agent/team instances.
"""

import logging
from modules.learning_module import LearningTeam
from modules.academic_support_module import AcademicSupportTeam
from modules.administrative_tasks_module import AdministrativeTasksTeam
from modules.communication_module import CommunicationTeam
from modules.curriculum_development_module import CurriculumDevelopmentTeam
from modules.enrollment_registration_module import EnrollmentAndRegistrationTeam
from modules.resource_management_module import ResourceManagementTeam

logger = logging.getLogger(__name__)

# ==============================================================================
# Module Definitions
# ==============================================================================

MODULES = [
    {
        'key': 'learning',
        'name': 'Learning Module',
        'description': 'Educational tutoring and assessment creation with adaptive learning support'
    },
    {
        'key': 'academic_support',
        'name': 'Academic Support Module',
        'description': 'Student success system with tutoring coordination, progress monitoring, and risk identification'
    },
    {
        'key': 'administrative_tasks',
        'name': 'Administrative Tasks Module',
        'description': 'School administration with AI grading, communications management, and workflow automation'
    },
    {
        'key': 'communication',
        'name': 'Communication Module',
        'description': 'Parent-school communication with meeting coordination, progress reporting, and family engagement'
    },
    {
        'key': 'curriculum_development',
        'name': 'Curriculum Development Module',
        'description': 'Adaptive curriculum creation, difficulty adjustment, and learning outcome tracking'
    },
    {
        'key': 'enrollment_registration',
        'name': 'Enrollment & Registration Module',
        'description': 'Student application processing, course enrollment, and schedule coordination'
    },
    {
        'key': 'resource_management',
        'name': 'Resource Management Module',
        'description': 'Facility allocation, maintenance coordination, and event planning'
    }
]

# ==============================================================================
# Manager Registry (Direct Agent/Team Instances)
# ==============================================================================
# NOTE: Agents are directly instantiated (not factory functions).
# The framework's BaseAgentService handles dynamic model swapping at runtime
# when clients provide modelConfig in their requests.

MANAGER_REGISTRY = {}

# Learning Module - Routes between tutor and quiz agents
try:
    MANAGER_REGISTRY['learning'] = LearningTeam
    logger.info("✓ Learning Module registered")
except Exception as e:
    logger.error(f"Failed to register Learning Module: {e}")

# Academic Support Module - Coordinates student success and intervention
try:
    MANAGER_REGISTRY['academic_support'] = AcademicSupportTeam
    logger.info("✓ Academic Support Module registered")
except Exception as e:
    logger.error(f"Failed to register Academic Support Module: {e}")

# Administrative Tasks Module - Routes grading, communications, and workflow requests
try:
    MANAGER_REGISTRY['administrative_tasks'] = AdministrativeTasksTeam
    logger.info("✓ Administrative Tasks Module registered")
except Exception as e:
    logger.error(f"Failed to register Administrative Tasks Module: {e}")

# Communication Module - Manages parent-school communication and engagement
try:
    MANAGER_REGISTRY['communication'] = CommunicationTeam
    logger.info("✓ Communication Module registered")
except Exception as e:
    logger.error(f"Failed to register Communication Module: {e}")

# Curriculum Development Module - Adaptive curriculum design and outcome tracking
try:
    MANAGER_REGISTRY['curriculum_development'] = CurriculumDevelopmentTeam
    logger.info("✓ Curriculum Development Module registered")
except Exception as e:
    logger.error(f"Failed to register Curriculum Development Module: {e}")

# Enrollment & Registration Module - Student application and enrollment processing
try:
    MANAGER_REGISTRY['enrollment_registration'] = EnrollmentAndRegistrationTeam
    logger.info("✓ Enrollment & Registration Module registered")
except Exception as e:
    logger.error(f"Failed to register Enrollment & Registration Module: {e}")

# Resource Management Module - Facility and resource coordination
try:
    MANAGER_REGISTRY['resource_management'] = ResourceManagementTeam
    logger.info("✓ Resource Management Module registered")
except Exception as e:
    logger.error(f"Failed to register Resource Management Module: {e}")

# ==============================================================================
# Module Requirements
# ==============================================================================

MODULE_REQUIREMENTS = {
    'learning': {
        'required_keys': ['openai'],
        'capabilities': ['tutoring', 'explanation', 'teaching', 'assessment', 'quiz_generation']
    },
    'academic_support': {
        'required_keys': ['openai'],
        'capabilities': ['personalized_support', 'progress_monitoring', 'risk_assessment', 'intervention_planning']
    },
    'administrative_tasks': {
        'required_keys': ['openai'],
        'capabilities': ['automated_grading', 'communications', 'workflow_automation', 'sla_management']
    },
    'communication': {
        'required_keys': ['openai'],
        'capabilities': ['parent_communication', 'meeting_coordination', 'progress_reporting', 'family_engagement']
    },
    'curriculum_development': {
        'required_keys': ['openai'],
        'capabilities': ['curriculum_design', 'difficulty_adaptation', 'outcome_tracking', 'standards_alignment']
    },
    'enrollment_registration': {
        'required_keys': ['openai'],
        'capabilities': ['application_processing', 'course_enrollment', 'schedule_coordination', 'admission_management']
    },
    'resource_management': {
        'required_keys': ['openai'],
        'capabilities': ['resource_allocation', 'facility_maintenance', 'event_planning', 'space_optimization']
    }
}
