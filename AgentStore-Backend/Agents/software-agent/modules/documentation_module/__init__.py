"""
Documentation Module
Provides documentation generation, wiki maintenance, and knowledge organization capabilities.
"""

import logging

logger = logging.getLogger(__name__)

try:
    from .teams import DocumentationTeam
    DOCUMENTATION_AVAILABLE = True
    logger.info("✓ Documentation Module loaded successfully")
except ImportError as e:
    DOCUMENTATION_AVAILABLE = False
    logger.error(f"Failed to load Documentation Module: {e}")
    DocumentationTeam = None

__all__ = ["DocumentationTeam", "DOCUMENTATION_AVAILABLE"]
