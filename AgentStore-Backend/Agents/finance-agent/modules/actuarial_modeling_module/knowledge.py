"""
Actuarial Modeling Module - Knowledge Base Configuration

Shared knowledge base for all actuarial modeling agents and teams.
"""

import os
import logging
from agno.vectordb.pgvector import SearchType
from agentframework.utils import create_knowledge_base

logger = logging.getLogger(__name__)


# ==============================================================================
# Actuarial Modeling Knowledge Base
# ==============================================================================

# Main knowledge base for actuarial modeling
actuarial_modeling_knowledge = create_knowledge_base(
    table_name="finance_actuarial_main_kb",
    search_type=SearchType.hybrid,
)

# Load actuarial knowledge content if knowledge base is available
if actuarial_modeling_knowledge:
    try:
        from agno.knowledge.reader.markdown_reader import MarkdownReader
        
        # Path to knowledge files
        module_dir = os.path.dirname(__file__)
        knowledge_dir = os.path.join(module_dir, 'Knowledge')
        
        knowledge_files = [
            'Actuarial_Modeling_Knowledge.md',
            'SolvencyII_Knowledge.md'
        ]
        
        for filename in knowledge_files:
            knowledge_path = os.path.join(knowledge_dir, filename)
            if os.path.exists(knowledge_path):
                actuarial_modeling_knowledge.add_content(
                    path=knowledge_path,
                    reader=MarkdownReader(),
                )
                logger.info(f"✓ Loaded {filename}")
            else:
                logger.warning(f"Knowledge file not found: {knowledge_path}")
                
    except Exception as e:
        logger.warning(f"Failed to load Actuarial Modeling Knowledge: {e}")


__all__ = ['actuarial_modeling_knowledge']
