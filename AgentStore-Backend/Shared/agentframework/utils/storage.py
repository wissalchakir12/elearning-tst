"""
Shared Storage Configuration

Central configuration for chat history and storage used across all agent services.
Import storage instances from here to ensure consistency.

Note: Storage is optional and requires agno.storage module.
"""

import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Try to import storage (optional)
try:
    from agno.storage.agent.postgres import PostgresAgentStorage
    STORAGE_AVAILABLE = True
except ImportError:
    logger.info("Agno storage not available - storage features disabled")
    PostgresAgentStorage = None
    STORAGE_AVAILABLE = False


# ==============================================================================
# Database Configuration
# ==============================================================================

# PostgreSQL connection URL
DB_URL = os.getenv('DB_URL', 'postgresql+psycopg2://ai:ai@postgres:5532/ai')

# Ensure psycopg2 driver
if 'postgresql+psycopg://' in DB_URL:
    DB_URL = DB_URL.replace('postgresql+psycopg://', 'postgresql+psycopg2://')


# ==============================================================================
# Storage Factory
# ==============================================================================

def create_agent_storage(
    table_name: str,
    db_url: Optional[str] = None,
):
    """
    Create a PostgreSQL agent storage instance.
    
    This stores agent sessions, runs, and messages in PostgreSQL.
    
    Args:
        table_name: Name of the database table
        db_url: PostgreSQL connection string (uses default if None)
        
    Returns:
        PostgresAgentStorage instance or None if not available
    """
    if not STORAGE_AVAILABLE:
        logger.info(f"Storage '{table_name}' not available (agno.storage not installed)")
        return None
    
    try:
        storage = PostgresAgentStorage(
            table_name=table_name,
            db_url=db_url or DB_URL,
        )
        logger.info(f"✓ Agent storage '{table_name}' initialized")
        return storage
        
    except Exception as e:
        logger.warning(f"Agent storage '{table_name}' unavailable: {e}")
        return None


# ==============================================================================
# Shared Storage Instances
# ==============================================================================

# RAG Agent Storage - Stores RAG agent chat history
rag_agent_storage = create_agent_storage(
    table_name="rag_agent_sessions",
)

# Example Agent Storage - Stores example agent chat history
example_agent_storage = create_agent_storage(
    table_name="example_agent_sessions",
)

# General Agent Storage - Can be shared across multiple agents
general_agent_storage = create_agent_storage(
    table_name="general_agent_sessions",
)


# ==============================================================================
# Storage Registry
# ==============================================================================

# Registry of available storage instances
STORAGE_REGISTRY = {
    'rag': rag_agent_storage,
    'example': example_agent_storage,
    'general': general_agent_storage,
}


def get_storage(name: str):
    """
    Get a storage instance by name.
    
    Args:
        name: Storage name (e.g., 'rag', 'example', 'general')
        
    Returns:
        PostgresAgentStorage instance or None
    """
    return STORAGE_REGISTRY.get(name)


# ==============================================================================
# Storage Configuration
# ==============================================================================

# Enable/disable storage globally
ENABLE_STORAGE = os.getenv('ENABLE_AGENT_STORAGE', 'true').lower() == 'true'

# Storage settings
STORAGE_CONFIG = {
    'enable_storage': ENABLE_STORAGE,
    'auto_create_tables': True,
    'db_url': DB_URL,
}


# ==============================================================================
# Exports
# ==============================================================================

__all__ = [
    # Factory
    'create_agent_storage',
    
    # Shared Storage Instances
    'rag_agent_storage',
    'example_agent_storage',
    'general_agent_storage',
    
    # Registry
    'STORAGE_REGISTRY',
    'get_storage',
    
    # Configuration
    'STORAGE_CONFIG',
    'ENABLE_STORAGE',
    'STORAGE_AVAILABLE',
    'DB_URL',
]
