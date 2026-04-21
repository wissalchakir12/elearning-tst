"""
Message Builder

Constructs structured messages with context, knowledge, and data.
"""

import json
import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)


class MessageBuilder:
    """
    Builds structured messages for agents.
    
    Combines:
    - Conversation history
    - Knowledge files
    - Data files
    - Additional instructions
    - User query
    """
    
    @staticmethod
    def build(
        user_message: str,
        conversation_history: list = None,
        knowledge_status: str = None,
        data_summary: str = None,
        data_content: Any = None,
        additional_instructions: str = None,
    ) -> str:
        """
        Build a structured message for the agent.
        
        Args:
            user_message: User's query
            conversation_history: List of recent exchanges
            knowledge_status: Knowledge ingestion status message
            data_summary: Summary of uploaded data file
            data_content: Actual data content (for small files)
            additional_instructions: Custom instructions
            
        Returns:
            Structured message string
        """
        parts = []
        
        # 1. Conversation History
        if conversation_history:
            parts.append("=== CONVERSATION HISTORY ===")
            for i, exchange in enumerate(conversation_history, 1):
                parts.append(f"\n[Message {i}]")
                parts.append(f"User: {exchange['user']}")
                parts.append(f"Assistant: {exchange['assistant']}")
            parts.append("\n=== END CONVERSATION HISTORY ===\n")
        
        # 2. Knowledge Status/Content
        if knowledge_status:
            parts.append(knowledge_status)
        
        # 3. Data Summary
        if data_summary:
            parts.append(f"\n[{data_summary}]")
        
        # 4. Data Content (for small datasets)
        if data_content:
            parts.append("\n=== DATA CONTENT ===")
            if isinstance(data_content, dict) or isinstance(data_content, list):
                parts.append(json.dumps(data_content, indent=2))
            else:
                parts.append(str(data_content))
            parts.append("=== END DATA CONTENT ===")
        
        # 5. Additional Instructions
        if additional_instructions:
            parts.append("\n=== ADDITIONAL INSTRUCTIONS ===")
            parts.append(additional_instructions)
            parts.append("=== END INSTRUCTIONS ===")
        
        # 6. User Query
        parts.append("\n=== USER QUERY ===")
        parts.append(user_message)
        parts.append("=== END USER QUERY ===")
        
        return "\n".join(parts)
    
    @staticmethod
    def build_simple(user_message: str, context: str = None) -> str:
        """
        Build a simple message without all the sections.
        
        Args:
            user_message: User's query
            context: Optional context to prepend
            
        Returns:
            Message string
        """
        if context:
            return f"{context}\n\n{user_message}"
        return user_message


__all__ = ['MessageBuilder']
