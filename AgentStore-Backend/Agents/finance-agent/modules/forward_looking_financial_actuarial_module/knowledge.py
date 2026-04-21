"""
Forward Looking Financial Actuarial Module - Knowledge Base Configuration

Shared knowledge base for all forward-looking financial actuarial agents.
"""

import os
import logging
from agno.vectordb.pgvector import SearchType
from agentframework.utils import create_knowledge_base

logger = logging.getLogger(__name__)


# ==============================================================================
# Forward Looking Financial Actuarial Knowledge Base
# ==============================================================================

# Main knowledge base
forward_looking_knowledge = create_knowledge_base(
    table_name="finance_forward_looking_main_kb",
    search_type=SearchType.hybrid,
)

# Load knowledge content if knowledge base is available
if forward_looking_knowledge:
    try:
        from agno.knowledge.reader.markdown_reader import MarkdownReader
        
        # Path to knowledge file
        module_dir = os.path.dirname(__file__)
        knowledge_path = os.path.join(module_dir, 'Knowledge', 'Forward_Looking_Financial_Actuarial_Knowledge.md')
        
        if os.path.exists(knowledge_path):
            forward_looking_knowledge.add_content(
                path=knowledge_path,
                reader=MarkdownReader(),
            )
            logger.info(f"✓ Loaded Forward_Looking_Financial_Actuarial_Knowledge.md")
        else:
            logger.warning(f"Knowledge file not found: {knowledge_path}")
                
    except Exception as e:
        logger.warning(f"Failed to load Forward Looking Knowledge: {e}")


__all__ = ['forward_looking_knowledge']
