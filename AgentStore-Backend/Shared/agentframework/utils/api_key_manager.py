"""
API Key Manager

Manages API keys from user configuration.
"""

import os
import logging
from typing import Dict, Optional, Any

logger = logging.getLogger(__name__)


class APIKeyManager:
    """
    Manages API keys for different providers.
    
    Features:
    - Extracts keys from request data
    - Sets environment variables
    - Validates required keys
    """
    
    def __init__(self, request_data: dict):
        """
        Initialize with request data.
        
        Args:
            request_data: Request data containing apiKeys
        """
        self.api_keys = request_data.get('apiKeys', {})
        self.model_config = request_data.get('modelConfig', {})
        
        # Extract individual keys
        self.openai_key = (
            self.api_keys.get('openaiApiKey') or 
            request_data.get('openaiApiKey') or 
            request_data.get('openai_api_key') or 
            os.getenv('OPENAI_API_KEY')
        )
        
        self.mistral_key = (
            self.api_keys.get('mistralApiKey') or 
            request_data.get('mistralApiKey') or 
            request_data.get('mistral_api_key') or 
            os.getenv('MISTRAL_API_KEY')
        )
        
        self.anthropic_key = (
            self.api_keys.get('anthropicApiKey') or 
            request_data.get('anthropicApiKey') or 
            request_data.get('anthropic_api_key') or 
            os.getenv('ANTHROPIC_API_KEY')
        )
        
        self.provider = self.model_config.get('modelProvider', 'openai')
        self.model_id = self.model_config.get('modelId', 'gpt-4o-mini')
    
    def get_key(self, provider: str) -> Optional[str]:
        """
        Get API key for specified provider.
        
        Args:
            provider: Provider name (openai, mistral, anthropic, exa, sgai, ...)
            
        Returns:
            API key or None
        """
        key_map = {
            'openai': self.openai_key,
            'mistral': self.mistral_key,
            'anthropic': self.anthropic_key,
            # Server-side tool keys — fall back to env vars
            'exa': os.getenv('EXA_API_KEY'),
            'sgai': os.getenv('SGAI_API_KEY'),
            'google': os.getenv('GOOGLE_API_KEY'),
            'github': os.getenv('GITHUB_TOKEN'),
            'airtable': os.getenv('AIRTABLE_API_KEY'),
        }
        return key_map.get(provider)
    
    def set_environment_variables(self):
        """Set API keys as environment variables"""
        if self.openai_key:
            os.environ['OPENAI_API_KEY'] = self.openai_key
        
        if self.mistral_key:
            os.environ['MISTRAL_API_KEY'] = self.mistral_key
        
        if self.anthropic_key:
            os.environ['ANTHROPIC_API_KEY'] = self.anthropic_key
        
        logger.debug(f"Set environment variables for model: {self.provider}/{self.model_id}")
    
    def validate_requirements(self, required_keys: list) -> tuple[bool, Optional[str]]:
        """
        Validate that required API keys are present.
        
        Args:
            required_keys: List of required provider names
            
        Returns:
            Tuple of (is_valid, error_message)
        """
        for provider in required_keys:
            key = self.get_key(provider)
            if not key:
                return False, f"{provider.upper()} API key is required but not provided"
        
        return True, None
    
    def get_config_dict(self) -> Dict[str, Any]:
        """
        Get configuration as dictionary.
        
        Returns:
            Configuration dictionary
        """
        return {
            'apiKeys': {
                'openaiApiKey': self.openai_key,
                'mistralApiKey': self.mistral_key,
                'anthropicApiKey': self.anthropic_key,
            },
            'modelConfig': {
                'modelProvider': self.provider,
                'modelId': self.model_id,
            }
        }


__all__ = ['APIKeyManager']
