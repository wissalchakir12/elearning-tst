"""
Code Quality Module
Provides code review, bug detection, and standards enforcement capabilities.
"""

import logging

logger = logging.getLogger(__name__)

try:
    from .teams import CodeQualityTeam
    CODE_QUALITY_AVAILABLE = True
    logger.info("✓ Code Quality Module loaded successfully")
except ImportError as e:
    CODE_QUALITY_AVAILABLE = False
    logger.error(f"Failed to load Code Quality Module: {e}")
    CodeQualityTeam = None

__all__ = ["CodeQualityTeam", "CODE_QUALITY_AVAILABLE"]
