"""
Project Management Module
Provides sprint management, backlog grooming, and team coordination capabilities.
"""

import logging

logger = logging.getLogger(__name__)

try:
    from .teams import ProjectManagementTeam
    PROJECT_MANAGEMENT_AVAILABLE = True
    logger.info("✓ Project Management Module loaded successfully")
except ImportError as e:
    PROJECT_MANAGEMENT_AVAILABLE = False
    logger.error(f"Failed to load Project Management Module: {e}")
    ProjectManagementTeam = None

__all__ = ["ProjectManagementTeam", "PROJECT_MANAGEMENT_AVAILABLE"]
