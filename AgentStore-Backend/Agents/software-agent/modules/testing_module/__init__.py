"""
Testing Module
Provides test case generation, test execution, and quality assurance capabilities.
"""

import logging

logger = logging.getLogger(__name__)

try:
    from .teams import TestingTeam
    TESTING_AVAILABLE = True
    logger.info("✓ Testing Module loaded successfully")
except ImportError as e:
    TESTING_AVAILABLE = False
    logger.error(f"Failed to load Testing Module: {e}")
    TestingTeam = None

__all__ = ["TestingTeam", "TESTING_AVAILABLE"]
