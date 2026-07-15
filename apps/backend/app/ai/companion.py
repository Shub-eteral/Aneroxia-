"""
AI Companion — the heart of the Mental Wellness Platform.

An emotionally intelligent AI companion that remembers users, adapts
to their communication style, and supports their mental wellness journey.

Design principles:
- Never diagnoses or prescribes
- Never claims to be human
- Always compassionate and validating
- Detects crisis signals and routes to professional resources
- Respects user autonomy and privacy
"""

from __future__ import annotations

import logging
from typing import AsyncGenerator, Optional

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.emotion.crisis_detector import CrisisAnalysis, CrisisDetector
from app.ai.emotion.emotion_classifier import EmotionClassifier
from app.ai.memory.memory_manager import MemoryManager, UserContext
from app.ai.prompts.templates import (
    build_crisis_prompt,
    build_evening_prompt,
    build_journal_reflection_prompt,
    build_morning_prompt,
    build_system_prompt,
    build_weekly_summary_prompt,
)
from app.ai.wisdom.wisdom_retriever import WisdomRetriever
from app.core.config import settings
from app.schemas.ai import AISessionType, EmotionTag, WisdomEntry

logger = logging.getLogger(__name__)


class AICompanion:
    """
    The heart of the platform. An emotionally intelligent AI companion
    that remembers users, adapts to their style, and supports their growth.
    Never claims to be human. Never diagnoses. Always compassionate.
    """

    def __init__(
        self,
        user_id: str,
        session_type: AISessionType,
        db: AsyncSession,
        redis,
    ) -> None:
        self.user_id = user_id
        self.session_type = session_type
        self.db = db
        self.redis = redis

        # Core LLM — GPT-4o for primary responses, GPT-4o-mini for quick tasks
        self._llm = ChatOpenAI(
            model=settings.OPENAI_PRIMARY_MODEL,
            temperature=0.75,
            streaming=True,
            api_key=settings.OPENAI_API_KEY,
        )
        self._fast_llm = ChatOpenAI(
            model=settings.OPENAI_FAST_MODEL,
            temperature=0.6,
            streaming=False,
            api_key=settings.OPENAI_API_KEY,
        )

        # Sub-systems
        self._memory = MemoryManager(db=db, redis=redis)
        self._emotion = EmotionClassifier(redis=redis)
        self._crisis = CrisisDetector(llm=self._fast_llm)
        self._wisdom = WisdomRetriever(db=db)

        # Loaded on initialize()
        self._user_context: Optional[UserContext] = None
        self._system_prompt: str = ""
        self._initialized: bool = False

    # ------------------------------------------------------------------
    # Lifecycle
    # ------------------------------------------------------------------

    async def initialize(self) -> None:
        """
        Load user's emotional profile, memories, and recent mood.
        Must be called before any response generation.
        """
        if self._initialized:
            return

        logger.info("Initializing AI companion for user=%s", self.user_id)

        # Load user context (preferences, name, pronouns, recent mood)
        self._user_context = await self._memory.get_user_context(self.user_id)

        # Build the personalised system prompt
        self._system_prompt = build_system_prompt(
            user_context=self._user_context,
            session_type=self.session_type,
        )

        self._initialized = True
        logger.info(
            "AI companion ready for user=%s, name=%s",
            self.user_id,
            self._user_context.preferred_name,
        )

    def _ensure_initialized(self) -> None:
        if not self._initialized:
            raise RuntimeError(
                "AICompanion.initialize() must be called before generating responses."
            )

    # ------------------------------------------------------------------
    # Core response streaming
    # ------------------------------------------------------------------

    async def stream_response(
        self,
        message: str,
        conversation_history: list[AIMessage],
    ) -> AsyncGenerator[str, None]:
        """
        Stream token-by-token AI response.

        Pipeline:
        1. Crisis pre-check (fast keyword scan)
        2. Retrieve relevant memories
        3. Classify emotion in user message
        4. Build contextual messages list
        5. Stream LLM response
        6. Async post-process: store emotion, update memory
        """
        self._ensure_initialized()

        # 1. Quick crisis pre-scan before spending tokens
        crisis_result: CrisisAnalysis = await self._crisis.analyze(message)

        if crisis_result.risk_level in ("high", "critical"):
            # Override normal flow — stream compassionate crisis response
            async for token in self._stream_crisis_response(crisis_result):
                yield token
            return

        # 2. Retrieve relevant memories for context injection
        memories = await self._memory.retrieve_relevant_memories(
            user_id=self.user_id,
            query=message,
            k=5,
        )

        # 3. Classify emotion in the incoming message
        try:
            emotion_result = await self._emotion.classify(message)
            current_emotions: list[EmotionTag] = emotion_result.primary_emotions
        except Exception as exc:
            logger.warning("Emotion classification failed: %s", exc)
            current_emotions = []

        # 4. Build the full messages list for the LLM
        system_msg = SystemMessage(content=self._system_prompt)

        # Inject memory context into the system message
        if memories:
            memory_context = "\n\n".join(
                f"[Memory {i + 1}]: {m.content}" for i, m in enumerate(memories)
            )
            system_msg = SystemMessage(
                content=self._system_prompt
                + f"\n\n## Relevant memories about this user:\n{memory_context}"
            )

        # Convert stored history and append new user message
        lc_history = self._convert_history(conversation_history)
        lc_history.append(HumanMessage(content=message))

        messages = [system_msg] + lc_history

        # 5. Stream LLM response token by token
        full_response = ""
        async for chunk in self._llm.astream(messages):
            token = chunk.content
            if token:
                full_response += token
                yield token

        # 6. Background post-processing (fire and forget)
        try:
            await self._emotion.cache_result(self.user_id, emotion_result)
        except Exception as exc:
            logger.warning("Failed to cache emotion result: %s", exc)

    async def _stream_crisis_response(
        self,
        crisis_result: CrisisAnalysis,
    ) -> AsyncGenerator[str, None]:
        """Stream a compassionate crisis-aware response."""
        prompt = build_crisis_prompt(
            user_name=self._user_context.preferred_name,
            risk_level=crisis_result.risk_level,
            resources=crisis_result.crisis_resources,
        )
        messages = [
            SystemMessage(content=self._system_prompt),
            HumanMessage(content=prompt),
        ]
        async for chunk in self._llm.astream(messages):
            token = chunk.content
            if token:
                yield token

    # ------------------------------------------------------------------
    # Specialised generation methods
    # ------------------------------------------------------------------

    async def get_morning_checkin(self) -> str:
        """
        Generate a personalised morning check-in based on yesterday's mood
        and the user's historical patterns.
        """
        self._ensure_initialized()
        prompt = await build_morning_prompt(
            user_context=self._user_context,
            memory_manager=self._memory,
        )
        messages = [
            SystemMessage(content=self._system_prompt),
            HumanMessage(content=prompt),
        ]
        response = await self._fast_llm.ainvoke(messages)
        return response.content

    async def get_evening_reflection(self) -> str:
        """Generate a gentle evening reflection prompt."""
        self._ensure_initialized()
        prompt = await build_evening_prompt(
            user_context=self._user_context,
            memory_manager=self._memory,
        )
        messages = [
            SystemMessage(content=self._system_prompt),
            HumanMessage(content=prompt),
        ]
        response = await self._fast_llm.ainvoke(messages)
        return response.content

    async def analyze_journal_entry(self, content: str) -> str:
        """
        Generate a compassionate AI reflection on a journal entry.
        Focus on validation, gentle curiosity, and forward-looking hope.
        """
        self._ensure_initialized()

        # Classify emotions in the journal for a more personalised reflection
        try:
            emotion_result = await self._emotion.classify(content)
            detected_emotions = emotion_result.primary_emotions
        except Exception:
            detected_emotions = []

        prompt = build_journal_reflection_prompt(
            journal_content=content,
            user_context=self._user_context,
            detected_emotions=detected_emotions,
        )
        messages = [
            SystemMessage(content=self._system_prompt),
            HumanMessage(content=prompt),
        ]
        response = await self._llm.ainvoke(messages)
        return response.content

    async def detect_crisis(
        self, message: str
    ) -> tuple[bool, str, list[str]]:
        """
        Returns (is_crisis, risk_level, resource_urls).
        Public wrapper around CrisisDetector for use by the API layer.
        """
        result: CrisisAnalysis = await self._crisis.analyze(message)
        is_crisis = result.risk_level in ("medium", "high", "critical")
        resource_urls = [r.url for r in result.crisis_resources if r.url]
        return is_crisis, result.risk_level, resource_urls

    async def get_contextual_wisdom(
        self, emotional_state: list[EmotionTag]
    ) -> WisdomEntry:
        """
        Retrieve a wisdom entry contextually matched to the user's current
        emotional state via RAG similarity search.
        """
        self._ensure_initialized()
        return await self._wisdom.retrieve_for_emotion(
            emotional_state=emotional_state,
            user_id=self.user_id,
        )

    async def update_memory(
        self, conversation: list[AIMessage]
    ) -> None:
        """
        Summarise the conversation and store important memories.
        Called at the end of each session.
        """
        self._ensure_initialized()
        if not conversation:
            return

        # Build a summary of the conversation
        summary_prompt = (
            "Summarise the following conversation in 2-3 sentences, "
            "focusing on what the user shared about themselves, their feelings, "
            "and any important life events or preferences mentioned. "
            "Write in third person from the perspective of a caring companion's notes.\n\n"
            + "\n".join(
                f"{'User' if isinstance(m, HumanMessage) else 'Serenity'}: {m.content}"
                for m in conversation[-20:]  # Last 20 messages
            )
        )

        try:
            response = await self._fast_llm.ainvoke(
                [HumanMessage(content=summary_prompt)]
            )
            summary = response.content
        except Exception as exc:
            logger.error("Memory summary generation failed: %s", exc)
            summary = ""

        await self._memory.store_conversation(
            user_id=self.user_id,
            messages=conversation,
            summary=summary,
        )

    async def generate_weekly_summary(self) -> str:
        """
        Generate a compassionate, insightful weekly emotional summary
        for the user, drawing on their mood logs and memories.
        """
        self._ensure_initialized()
        prompt = await build_weekly_summary_prompt(
            user_context=self._user_context,
            memory_manager=self._memory,
        )
        messages = [
            SystemMessage(content=self._system_prompt),
            HumanMessage(content=prompt),
        ]
        response = await self._llm.ainvoke(messages)
        return response.content

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    def _convert_history(
        self, history: list[AIMessage]
    ) -> list[HumanMessage | AIMessage]:
        """
        Convert stored conversation history objects to LangChain message types.
        Expected schema: each item has .role ('user'|'assistant') and .content.
        """
        converted = []
        for msg in history:
            role = getattr(msg, "role", "user")
            content = getattr(msg, "content", str(msg))
            if role == "user":
                converted.append(HumanMessage(content=content))
            else:
                converted.append(AIMessage(content=content))
        return converted
