"""
Security Module
Provides vulnerability scanning, compliance monitoring, and security auditing capabilities.
"""

import logging

logger = logging.getLogger(__name__)

try:
    from .teams import SecurityTeam
    SECURITY_AVAILABLE = True
    logger.info("✓ Security Module loaded successfully")
except ImportError as e:
    SECURITY_AVAILABLE = False
    logger.error(f"Failed to load Security Module: {e}")
    SecurityTeam = None

__all__ = ["SecurityTeam", "SECURITY_AVAILABLE"]
