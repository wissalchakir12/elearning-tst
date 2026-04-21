"""
DevOps Module
Provides CI/CD pipeline orchestration, deployment management, and system monitoring capabilities.
"""

import logging

logger = logging.getLogger(__name__)

try:
    from .teams import DevOpsTeam
    DEVOPS_AVAILABLE = True
    logger.info("✓ DevOps Module loaded successfully")
except ImportError as e:
    DEVOPS_AVAILABLE = False
    logger.error(f"Failed to load DevOps Module: {e}")
    DevOpsTeam = None

__all__ = ["DevOpsTeam", "DEVOPS_AVAILABLE"]
