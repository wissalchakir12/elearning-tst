"""
Agent Router

Handles routing of requests to appropriate agent handlers.
"""

import logging
from typing import Callable, Optional

logger = logging.getLogger(__name__)


class AgentRouter:
    """
    Routes messages to appropriate module handlers.
    Maintains registry of handlers and agent instances.
    """
    
    _handlers = {}
    _agent_instances = {}
    
    @classmethod
    def register(cls, module_key: str, handler: Callable, agent_instance=None):
        """
        Register a handler for a module.
        
        Args:
            module_key: Module identifier
            handler: Callable to handle requests
            agent_instance: Optional agent instance with knowledge base
        """
        cls._handlers[module_key] = handler
        if agent_instance:
            cls._agent_instances[module_key] = agent_instance
        logger.info(f"✓ Registered handler for module: {module_key}")
    
    @classmethod
    def get_agent_instance(cls, module_key: str):
        """Get agent instance for a module (if it has one)"""
        return cls._agent_instances.get(module_key)
    
    @classmethod
    def handle(cls, module_key: str, user_text: str) -> str:
        """
        Route request to appropriate handler.
        
        Args:
            module_key: Module to route to
            user_text: User's message
            
        Returns:
            Agent response as string
        """
        handler = cls._handlers.get(module_key)
        if not handler:
            logger.warning(f"No handler for module {module_key}")
            return f"Module {module_key} not available"
        
        try:
            response = handler(user_text)
            
            # Handle streaming responses (generators)
            if hasattr(response, '__iter__') and not isinstance(response, (str, bytes)):
                # Check if it's a generator or iterator
                try:
                    # For agno streaming, each chunk contains the full accumulated content
                    # Simply take the very last chunk (which has the complete final response)
                    last_chunk = None
                    chunk_count = 0
                    
                    for chunk in response:
                        chunk_count += 1
                        last_chunk = chunk
                    
                    logger.info(f"Stream consumed: {chunk_count} chunks total")
                    
                    if last_chunk:
                        result = str(last_chunk.content if hasattr(last_chunk, 'content') else last_chunk)
                        logger.info(f"Final chunk: {len(result)} chars")
                        
                        # Extract reasoning and final response
                        parsed = cls._parse_reasoning_response(result)
                        return parsed
                    
                    logger.warning("No chunks in stream, returning empty")
                    return ""
                except TypeError:
                    # Not iterable, fall through to normal handling
                    pass
            
            # Handle normal responses
            response_text = str(response.content if hasattr(response, 'content') else response)
            parsed = cls._parse_reasoning_response(response_text)
            return parsed
        except Exception as e:
            logger.error(f"Handler error for {module_key}: {e}")
            raise
    
    @classmethod
    def _parse_reasoning_response(cls, text: str) -> str:
        """
        Since add_instructions=False, reasoning is hidden.
        Just return the text as-is (no parsing needed).
        """
        return text
    
    @classmethod
    def create_handler(cls, team):
        """
        Create a handler function for a team/agent.
        
        Args:
            team: Team or Agent instance
            
        Returns:
            Handler function
        """
        def handler(user_text: str):
            try:
                if hasattr(team, 'run'):
                    return team.run(user_text)
                elif hasattr(team, 'chat'):
                    return team.chat(user_text)
                elif callable(team):
                    return team(user_text)
                else:
                    raise ValueError(f"Team {team} is not callable")
            except Exception as e:
                logger.error(f"Error executing handler: {e}")
                raise
        return handler
    
    @classmethod
    def get_registered_modules(cls) -> list:
        """Get list of registered module keys"""
        return list(cls._handlers.keys())
    
    @classmethod
    def is_registered(cls, module_key: str) -> bool:
        """Check if module is registered"""
        return module_key in cls._handlers


__all__ = ['AgentRouter']
