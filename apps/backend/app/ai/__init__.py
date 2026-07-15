"""
AI Engine package for the Mental Wellness Platform.

This package contains the core AI components:
- AICompanion: Main orchestrator and conversational agent
- LangGraph agent: State machine for multi-step reasoning
- Memory system: Long-term, episodic, and semantic memory
- Emotion engine: Classification, crisis detection, and trend analysis
- Wisdom retrieval: RAG-based contextual wisdom
- Prompt management: System prompts and template builders
- Voice processing: Voice emotion analysis
"""

from app.ai.companion import AICompanion
from app.ai.langgraph_agent import AIAgentGraph

__all__ = [
    "AICompanion",
    "AIAgentGraph",
]
