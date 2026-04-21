"""
Knowledge Base Utilities

Shared utilities for creating and managing knowledge bases across all agent services.
"""

import os
import logging
from typing import Optional, List, Any
from agno.knowledge.knowledge import Knowledge
from agno.knowledge.reader.markdown_reader import MarkdownReader
from agno.vectordb.pgvector import PgVector, SearchType

logger = logging.getLogger(__name__)


# ==============================================================================
# Database Configuration
# ==============================================================================

def get_db_url() -> str:
    """
    Get PostgreSQL connection URL from environment variables.
    
    Checks multiple environment variables in order:
    1. PGVECTOR_DB_URL
    2. DB_URL
    3. POSTGRES_URL
    4. Default: postgresql+psycopg2://ai:ai@postgres_model:5432/model_agent
    
    Returns:
        PostgreSQL connection string with psycopg2 driver
    """
    db_url = (
        os.getenv('PGVECTOR_DB_URL') or 
        os.getenv('DB_URL') or 
        os.getenv('POSTGRES_URL') or 
        'postgresql+psycopg2://ai:ai@postgres_model:5432/model_agent'
    )
    
    # Ensure psycopg2 driver
    if 'postgresql+psycopg://' in db_url:
        db_url = db_url.replace('postgresql+psycopg://', 'postgresql+psycopg2://')
    
    return db_url


# ==============================================================================
# Embedders Configuration
# ==============================================================================

def get_default_embedder() -> Optional[Any]:
    """
    Get the default embedder based on EMBEDDER_TYPE environment variable.
    
    Options:
    - "openai": Uses OpenAI embeddings (requires OPENAI_API_KEY)
    - "sentence-transformer": Uses local SentenceTransformer (free, default)
    
    Returns:
        Embedder instance or None if initialization fails
    """
    embedder_type = os.getenv('EMBEDDER_TYPE', 'sentence-transformer').lower()
    
    if embedder_type == 'openai':
        try:
            from agno.knowledge.embedder.openai import OpenAIEmbedder
            
            openai_api_key = os.getenv('OPENAI_API_KEY')
            if openai_api_key:
                embedder = OpenAIEmbedder(
                    id="text-embedding-3-small",
                    api_key=openai_api_key,
                )
                logger.info("✓ Using OpenAI embedder (text-embedding-3-small)")
                return embedder
            else:
                logger.warning("EMBEDDER_TYPE=openai but OPENAI_API_KEY not set, falling back to sentence-transformer")
                embedder_type = 'sentence-transformer'
        except ImportError as e:
            logger.warning(f"Failed to import OpenAI embedder: {e}, falling back to sentence-transformer")
            embedder_type = 'sentence-transformer'
    
    if embedder_type == 'sentence-transformer':
        try:
            from agno.knowledge.embedder.sentence_transformer import SentenceTransformerEmbedder
            
            embedder = SentenceTransformerEmbedder(
                id="sentence-transformers/all-MiniLM-L6-v2"
            )
            logger.info("✓ Using SentenceTransformer embedder (all-MiniLM-L6-v2) - Free, local")
            return embedder
        except ImportError as e:
            logger.error(f"Failed to import SentenceTransformer embedder: {e}")
            logger.error("Please install: pip install sentence-transformers")
        except Exception as e:
            logger.error(f"Failed to initialize SentenceTransformer embedder: {e}")
    
    return None


def get_openai_embedder(model: str = "text-embedding-3-small") -> Optional[Any]:
    """
    Get an OpenAI embedder instance.
    
    Args:
        model: OpenAI embedding model ID
               Options: "text-embedding-3-small", "text-embedding-3-large"
    
    Returns:
        OpenAI embedder instance or None if unavailable
    """
    try:
        from agno.knowledge.embedder.openai import OpenAIEmbedder
        
        openai_api_key = os.getenv('OPENAI_API_KEY')
        if openai_api_key:
            return OpenAIEmbedder(id=model, api_key=openai_api_key)
        else:
            logger.warning("OPENAI_API_KEY not set")
            return None
    except ImportError:
        logger.warning("OpenAI embedder not available")
        return None


def get_sentence_transformer_embedder(model: str = "sentence-transformers/all-MiniLM-L6-v2") -> Optional[Any]:
    """
    Get a SentenceTransformer embedder instance.
    
    Args:
        model: SentenceTransformer model ID
    
    Returns:
        SentenceTransformer embedder instance or None if unavailable
    """
    try:
        from agno.knowledge.embedder.sentence_transformer import SentenceTransformerEmbedder
        return SentenceTransformerEmbedder(id=model)
    except ImportError:
        logger.error("SentenceTransformer not available. Install: pip install sentence-transformers")
        return None


# ==============================================================================
# Knowledge Base Factory Functions
# ==============================================================================

def create_knowledge_base(
    table_name: str,
    db_url: Optional[str] = None,
    embedder: Optional[Any] = None,
    search_type: SearchType = SearchType.hybrid
) -> Optional[Knowledge]:
    """
    Create an empty knowledge base instance (no files loaded).
    
    This is a simpler factory for creating knowledge bases that will be populated
    manually or don't need initial file loading. For loading files automatically,
    use `create_knowledge()` instead.
    
    Args:
        table_name: Name of the database table
        db_url: PostgreSQL connection string (uses environment default if None)
        embedder: Embedder instance (uses default embedder if None)
        search_type: Search type (hybrid, vector, or fulltext)
        
    Returns:
        Empty Knowledge instance or None if DB unavailable
        
    Example:
        ```python
        from agentframework.utils import create_knowledge_base
        
        kb = create_knowledge_base(table_name="my_knowledge")
        if kb:
            kb.add_content(path="docs/readme.md")
        ```
    """
    try:
        knowledge = Knowledge(
            vector_db=PgVector(
                table_name=table_name,
                db_url=db_url or get_db_url(),
                search_type=search_type,
                embedder=embedder or get_default_embedder(),
            ),
        )
        logger.info(f"✓ Knowledge base '{table_name}' initialized")
        return knowledge
        
    except Exception as e:
        logger.warning(f"Knowledge base '{table_name}' unavailable: {e}")
        return None


def create_knowledge(
    table_name: str,
    knowledge_files: List[str],
    module_dir: str,
    db_url: Optional[str] = None,
    embedder: Optional[Any] = None,
    search_type: SearchType = SearchType.hybrid,
    description: Optional[str] = None
) -> Optional[Knowledge]:
    """
    Create a knowledge base from an array of files.
    
    This is the standard knowledge creation utility used across all TalentPerformers
    agent services. It handles:
    - Creating PgVector vector database instances
    - Loading knowledge files from the module's knowledge folder
    - Configuring embeddings and search
    
    Args:
        table_name: Database table name for vector storage (e.g., "tutoring_assistant_knowledge")
        knowledge_files: List of knowledge file paths relative to module's knowledge folder
                        Example: ["high_school.md", "college_prep.md"]
        module_dir: Absolute path to the module directory (use os.path.dirname(os.path.dirname(__file__)))
        db_url: PostgreSQL connection string (uses environment default if None)
        embedder: Embedder instance (uses default embedder if None)
        search_type: Search type - hybrid (default), vector, or fulltext
        description: Optional description for the knowledge base
        
    Returns:
        Knowledge instance with loaded content, or None if DB unavailable
        
    Example:
        ```python
        import os
        from agentframework.utils import create_knowledge
        
        MODULE_DIR = os.path.dirname(os.path.dirname(__file__))
        
        tutoring_knowledge = create_knowledge(
            table_name="tutoring_assistant_knowledge",
            knowledge_files=["high_school.md", "resources.md"],
            module_dir=MODULE_DIR,
            description="Tutoring policies and resources"
        )
        ```
    
    Environment Variables:
        USE_VECTOR_DB: Set to "1", "true", or "yes" to enable vector database
        PGVECTOR_DB_URL or POSTGRES_URL or DB_URL: PostgreSQL connection string
        EMBEDDER_TYPE: "openai" (requires OPENAI_API_KEY) or "sentence-transformer" (free, local, default)
        OPENAI_API_KEY: OpenAI API key for embeddings (only if EMBEDDER_TYPE=openai)
    """
    try:
        # Use provided embedder or get default
        if embedder is None:
            embedder = get_default_embedder()
            
        if embedder is None:
            logger.error("No embedder available")
            return None
        
        # Check if vector DB should be used
        use_vector_db = os.getenv("USE_VECTOR_DB", "").lower() in ("1", "true", "yes")
        
        vector_db = None
        if use_vector_db:
            try:
                vector_db = PgVector(
                    table_name=table_name,
                    db_url=db_url or get_db_url(),
                    search_type=search_type,
                    embedder=embedder,
                )
            except Exception as e:
                logger.warning(f"Vector DB initialization failed for '{table_name}': {e}")
        
        # Create knowledge base
        knowledge = Knowledge(
            name=description or table_name,
            description=description,
            vector_db=vector_db,
        )
        
        # Load knowledge files from module's knowledge folder (try both cases)
        knowledge_dir_lower = os.path.join(module_dir, "knowledge")
        knowledge_dir_upper = os.path.join(module_dir, "Knowledge")
        knowledge_dir = knowledge_dir_upper if os.path.isdir(knowledge_dir_upper) else knowledge_dir_lower
        loaded_files = []
        
        for file_path in knowledge_files:
            full_path = os.path.join(knowledge_dir, file_path)
            
            if os.path.exists(full_path):
                try:
                    knowledge.add_content(
                        path=full_path,
                        reader=MarkdownReader(),
                    )
                    loaded_files.append(file_path)
                except Exception as e:
                    logger.warning(f"Failed to load knowledge file '{file_path}': {e}")
            else:
                logger.warning(f"Knowledge file not found: {full_path}")
        
        if loaded_files:
            logger.info(f"✓ Knowledge base '{table_name}' initialized with {len(loaded_files)} file(s): {', '.join(loaded_files)}")
        else:
            logger.warning(f"Knowledge base '{table_name}' created but no files loaded")
        
        return knowledge
        
    except Exception as e:
        logger.error(f"Failed to create knowledge base '{table_name}': {e}")
        return None


# ==============================================================================
# Exports
# ==============================================================================

__all__ = [
    # Utilities
    'get_db_url',
    'get_default_embedder',
    'get_openai_embedder',
    'get_sentence_transformer_embedder',
    
    # Factories
    'create_knowledge',
    'create_knowledge_base',
]
