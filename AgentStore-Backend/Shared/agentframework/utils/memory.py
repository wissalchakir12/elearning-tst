"""
Shared Memory Configuration

Central configuration for agent memory across all agent services.
Memory allows agents to remember information across conversations.
"""

import os
import logging
from typing import Optional

logger = logging.getLogger(__name__)

# Try to import memory (optional)
try:
    from agno.memory import MemoryManager
    from agno.db.sqlite import SqliteDb
    from agno.db.postgres import PostgresDb
    MEMORY_AVAILABLE = True
except ImportError:
    logger.info("Agno memory not available - memory features disabled")
    MemoryManager = None
    SqliteDb = None
    PostgresDb = None
    MEMORY_AVAILABLE = False


# ==============================================================================
# Database Configuration
# ==============================================================================

# PostgreSQL connection URL for memory storage
DB_URL = os.getenv('DB_URL', 'postgresql+psycopg2://ai:ai@postgres:5532/ai')

# Ensure psycopg2 driver
if 'postgresql+psycopg://' in DB_URL:
    DB_URL = DB_URL.replace('postgresql+psycopg://', 'postgresql+psycopg2://')


# ==============================================================================
# Database Factory
# ==============================================================================

def create_db(db_url: Optional[str] = None):
    """
    Create a database instance for memory storage.
    
    Args:
        db_url: PostgreSQL connection string (uses default if None)
        
    Returns:
        PostgresDb instance or None if not available
    """
    if not MEMORY_AVAILABLE:
        logger.info("Database not available (agno.db not installed)")
        return None
    
    try:
        db = PostgresDb(
            db_url=db_url or DB_URL,
        )
        logger.info("✓ Database for memory initialized")
        return db
        
    except Exception as e:
        logger.warning(f"Database unavailable: {e}")
        return None


# ==============================================================================
# Memory Manager Factory
# ==============================================================================

def create_memory_manager(
    model,
    db=None,
):
    """
    Create a MemoryManager instance (Agno pattern).
    
    Memory Manager allows agents to:
    - Store facts and information about users
    - Retrieve relevant memories automatically
    - Remember context across conversations
    
    Args:
        model: The AI model to use for memory operations
        db: Database instance (uses shared db if None)
        
    Returns:
        MemoryManager instance or None if not available
    """
    if not MEMORY_AVAILABLE:
        logger.info("MemoryManager not available (agno.memory not installed)")
        return None
    
    try:
        memory_manager = MemoryManager(
            model=model,
            db=db or shared_db,
        )
        logger.info("✓ MemoryManager initialized")
        return memory_manager
        
    except Exception as e:
        logger.warning(f"MemoryManager unavailable: {e}")
        return None


# ==============================================================================
# Shared Database Instance
# ==============================================================================

# Shared database for all memory managers
shared_db = create_db()


# ==============================================================================
# Memory Manager Creation Helper
# ==============================================================================

def create_rag_memory_manager():
    """Create memory manager for RAG agent"""
    if not MEMORY_AVAILABLE:
        return None
    from agentframework.utils.models import RAG_MODEL
    return create_memory_manager(model=RAG_MODEL, db=shared_db)


def create_example_memory_manager():
    """Create memory manager for example agent"""
    if not MEMORY_AVAILABLE:
        return None
    from agentframework.utils.models import DEFAULT_MODEL
    return create_memory_manager(model=DEFAULT_MODEL, db=shared_db)


# ==============================================================================
# Shared Memory Manager Instances
# ==============================================================================

# Note: These will be created lazily to avoid circular imports
# Import in your agent file as needed:
# from agentframework.utils.memory import create_rag_memory_manager
# memory_manager = create_rag_memory_manager()


# ==============================================================================
# Memory Configuration
# ==============================================================================

# Enable/disable memory globally
ENABLE_MEMORY = os.getenv('ENABLE_AGENT_MEMORY', 'true').lower() == 'true'

# Memory settings
MEMORY_CONFIG = {
    'enable_memory': ENABLE_MEMORY,
    'auto_create_tables': True,
    'db_url': DB_URL,
}


# ==============================================================================
# Exports
# ==============================================================================

__all__ = [
    # Factories
    'create_db',
    'create_memory_manager',
    'create_rag_memory_manager',
    'create_example_memory_manager',
    
    # Shared Database
    'shared_db',
    
    # Configuration
    'MEMORY_CONFIG',
    'ENABLE_MEMORY',
    'MEMORY_AVAILABLE',
    'DB_URL',
]
