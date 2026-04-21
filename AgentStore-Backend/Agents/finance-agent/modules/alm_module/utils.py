"""
ALM Module Utilities

Infrastructure helpers for the ALM team.
"""

import logging
from typing import Optional

logger = logging.getLogger(__name__)


class TeamAdapter:
    """
    Infrastructure adapter for BaseAgentService compatibility with teams.
    
    This adapter wraps an Agno Team to provide the interface
    expected by BaseAgentService (run method).
    
    Also exposes the team's attributes for serialization.
    """
    
    def __init__(self, team):
        """
        Initialize adapter.
        
        Args:
            team: Agno Team instance
        """
        self.team = team
        
        # Expose team attributes for serialization
        self.name = getattr(team, 'name', None)
        self.description = getattr(team, 'description', None)
        self.instructions = getattr(team, 'instructions', None)
        self.members = getattr(team, 'members', None)
        
        # For compatibility - teams don't have knowledge, but we expose None
        self.knowledge = None
        self.db = None
        self.memory_manager = None
        self.learning = None
        self.model = getattr(team, 'model', None)
    
    def run(self, message: str):
        """
        Execute team with message.
        
        Args:
            message: User message
            
        Returns:
            Team response
        """
        if hasattr(self.team, 'run'):
            return self.team.run(message)
        elif hasattr(self.team, 'chat'):
            return self.team.chat(message)
        elif callable(self.team):
            return self.team(message)
        else:
            raise ValueError(f"Team {self.team} is not callable")
    
    def __call__(self, message: str):
        """Allow direct calling of adapter"""
        return self.run(message)


__all__ = ['TeamAdapter']
