"""
LangGraph-based state machine for the AI Companion.

This agent orchestrates the full reasoning pipeline:
  1. Route the incoming message
  2. Detect crisis signals
  3. Retrieve semantic memories
  4. Classify emotion
  5. Generate the response
  6. Store updated memory

The graph uses conditional edges for smart routing and
supports checkpointing via Redis for fault tolerance.
"""

from __future__ import annotations

import json
import logging
from typing import Annotated, Any, Optional, Sequence, TypedDict

from langchain_core.messages import AIMessage, BaseMessage, HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.base import BaseCheckpointSaver
from langgraph.graph import END, StateGraph
from langgraph.graph.message import add_messages
from pydantic import BaseModel

from app.ai.emotion.crisis_detector import CrisisAnalysis, CrisisDetector
from app.ai.emotion.emotion_classifier import EmotionClassifier, EmotionResult
from app.ai.memory.memory_manager import MemoryManager
from app.ai.prompts.system_prompts import SERENITY_SYSTEM_PROMPT
from app.ai.wisdom.wisdom_retriever import WisdomRetriever

from openai import OpenAI
from app.config import settings

logger = logging.getLogger(__name__)


# ---------------------------------------------------------------------------
# State Schema
# ---------------------------------------------------------------------------
client = OpenAI(api_key=settings.OPENAI_API_KEY)

class AgentState(TypedDict):
    """Full state object threaded through every node in the graph."""

    # Immutable session metadata
    user_id: str
    session_id: str
    session_type: str  # 'chat' | 'journal' | 'checkin' | 'crisis'

    # Conversation
    messages: Annotated[Sequence[BaseMessage], add_messages]

    # Routing
    route: str  # 'normal' | 'crisis' | 'wisdom' | 'reflection'

    # Emotion analysis
    emotion_result: Optional[dict]  # Serialised EmotionResult
    primary_emotions: list[str]
    emotional_intensity: float
    sentiment_polarity: float

    # Crisis analysis
    crisis_result: Optional[dict]  # Serialised CrisisAnalysis
    risk_level: str  # 'none' | 'low' | 'medium' | 'high' | 'critical'
    crisis_resources: list[dict]

    # Memory
    retrieved_memories: list[dict]
    memory_summary: str

    # Wisdom
    wisdom_entry: Optional[dict]

    # User context
    user_name: str
    user_pronouns: str
    user_preferences: dict

    # Output
    final_response: str
    should_stream: bool
    error: Optional[str]


# ---------------------------------------------------------------------------
# Node implementations
# ---------------------------------------------------------------------------


class GraphNodes:
    """
    Encapsulates all node logic.  Each node receives the full AgentState,
    performs its computation, and returns a partial state update dict.
    """

    def __init__(
        self,
        llm: ChatOpenAI,
        fast_llm: ChatOpenAI,
        memory_manager: MemoryManager,
        emotion_classifier: EmotionClassifier,
        crisis_detector: CrisisDetector,
        wisdom_retriever: WisdomRetriever,
    ) -> None:
        self._llm = llm
        self._fast_llm = fast_llm
        self._memory = memory_manager
        self._emotion = emotion_classifier
        self._crisis = crisis_detector
        self._wisdom = wisdom_retriever

    # ------------------------------------------------------------------
    # Node: router
    # ------------------------------------------------------------------

    async def router(self, state: AgentState) -> dict:
        """
        Inspect the latest human message and decide the processing route:
        - 'crisis'     → crisis detection triggered
        - 'wisdom'     → user is seeking inspiration / guidance
        - 'reflection' → journaling / deep introspection requested
        - 'normal'     → standard conversation
        """
        last_human = self._get_last_human(state["messages"])
        if not last_human:
            return {"route": "normal", "error": None}

        text = last_human.content.lower()

        # Quick keyword routing before spending tokens on LLM
        crisis_keywords = {"die", "kill myself", "end it", "suicide", "hurt myself"}
        wisdom_keywords = {"inspire", "wisdom", "quote", "meaning", "purpose", "hope"}
        reflection_keywords = {"journal", "reflect", "think about", "feel about", "process"}

        if any(kw in text for kw in crisis_keywords):
            return {"route": "crisis", "error": None}
        if any(kw in text for kw in wisdom_keywords):
            return {"route": "wisdom", "error": None}
        if any(kw in text for kw in reflection_keywords):
            return {"route": "reflection", "error": None}

        # LLM-based routing for ambiguous messages
        routing_prompt = (
            "Classify the following user message into exactly one category:\n"
            "- 'crisis': user expresses self-harm, suicidal thoughts, or extreme distress\n"
            "- 'wisdom': user seeks inspiration, quotes, or philosophical guidance\n"
            "- 'reflection': user wants to journal, reflect, or process emotions deeply\n"
            "- 'normal': standard conversational message\n\n"
            f"Message: {last_human.content}\n\n"
            "Respond with only the category word."
        )

        try:
            resp = await self._fast_llm.ainvoke(
                [HumanMessage(content=routing_prompt)]
            )
            route = resp.content.strip().lower()
            if route not in ("crisis", "wisdom", "reflection", "normal"):
                route = "normal"
        except Exception as exc:
            logger.warning("Router LLM call failed: %s", exc)
            route = "normal"

        return {"route": route, "error": None}

    # ------------------------------------------------------------------
    # Node: crisis_checker
    # ------------------------------------------------------------------

    async def crisis_checker(self, state: AgentState) -> dict:
        """
        Full crisis analysis using the CrisisDetector pipeline.
        Updates risk_level, crisis_resources, and crisis_result.
        """
        last_human = self._get_last_human(state["messages"])
        if not last_human:
            return {"risk_level": "none", "crisis_resources": [], "crisis_result": None}

        try:
            analysis: CrisisAnalysis = await self._crisis.analyze(last_human.content)
            return {
                "risk_level": analysis.risk_level,
                "crisis_resources": [r.model_dump() for r in analysis.crisis_resources],
                "crisis_result": analysis.model_dump(),
                "error": None,
            }
        except Exception as exc:
            logger.error("Crisis checker failed: %s", exc)
            return {
                "risk_level": "none",
                "crisis_resources": [],
                "crisis_result": None,
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Node: emotional_analyzer
    # ------------------------------------------------------------------

    async def emotional_analyzer(self, state: AgentState) -> dict:
        """
        Classify the emotional content of the last user message.
        Results drive the response tone and wisdom selection.
        """
        last_human = self._get_last_human(state["messages"])
        if not last_human:
            return {
                "emotion_result": None,
                "primary_emotions": ["neutral"],
                "emotional_intensity": 0.5,
                "sentiment_polarity": 0.0,
            }

        try:
            result: EmotionResult = await self._emotion.classify(last_human.content)
            return {
                "emotion_result": result.model_dump(),
                "primary_emotions": [e.value for e in result.primary_emotions],
                "emotional_intensity": result.intensity,
                "sentiment_polarity": result.sentiment_polarity,
                "error": None,
            }
        except Exception as exc:
            logger.warning("Emotional analyzer failed: %s", exc)
            return {
                "emotion_result": None,
                "primary_emotions": ["neutral"],
                "emotional_intensity": 0.5,
                "sentiment_polarity": 0.0,
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Node: memory_retriever
    # ------------------------------------------------------------------

    async def memory_retriever(self, state: AgentState) -> dict:
        """
        Retrieve semantically relevant memories for the current message.
        Injects context so the LLM can personalise its response.
        """
        last_human = self._get_last_human(state["messages"])
        if not last_human:
            return {"retrieved_memories": [], "memory_summary": ""}

        try:
            memories = await self._memory.retrieve_relevant_memories(
                user_id=state["user_id"],
                query=last_human.content,
                k=5,
            )
            summary = await self._memory.summarize_memories(state["user_id"])
            return {
                "retrieved_memories": [m.model_dump() for m in memories],
                "memory_summary": summary,
                "error": None,
            }
        except Exception as exc:
            logger.error("Memory retriever failed: %s", exc)
            return {
                "retrieved_memories": [],
                "memory_summary": "",
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Node: wisdom_fetcher
    # ------------------------------------------------------------------

    async def wisdom_fetcher(self, state: AgentState) -> dict:
        """
        RAG retrieval of a contextually relevant wisdom entry.
        Only active on the 'wisdom' route.
        """
        from app.schemas.ai import EmotionTag

        primary_emotions = state.get("primary_emotions", ["neutral"])
        try:
            emotion_tags = [
                EmotionTag(emotion)
                for emotion in primary_emotions
                if emotion in EmotionTag.__members__
            ]
        except Exception:
            emotion_tags = []

        try:
            entry = await self._wisdom.retrieve_for_emotion(
                emotional_state=emotion_tags,
                user_id=state["user_id"],
            )
            return {"wisdom_entry": entry.model_dump(), "error": None}
        except Exception as exc:
            logger.warning("Wisdom fetcher failed: %s", exc)
            return {"wisdom_entry": None, "error": str(exc)}

    # ------------------------------------------------------------------
    # Node: response_generator
    # ------------------------------------------------------------------

    async def response_generator(self, state: AgentState) -> dict:
        """
        Build the full prompt context and generate the final AI response.
        Incorporates: system prompt + memories + emotion context + conversation.
        """
        # Build enriched system prompt
        system_content = SERENITY_SYSTEM_PROMPT

        if state.get("memory_summary"):
            system_content += (
                f"\n\n## What you remember about {state['user_name']}:\n"
                f"{state['memory_summary']}"
            )

        if state.get("retrieved_memories"):
            mem_lines = "\n".join(
                f"- {m['content']}" for m in state["retrieved_memories"][:5]
            )
            system_content += f"\n\n## Recent relevant memories:\n{mem_lines}"

        if state.get("primary_emotions"):
            system_content += (
                f"\n\n## Current emotional state detected: "
                f"{', '.join(state['primary_emotions'])} "
                f"(intensity: {state.get('emotional_intensity', 0.5):.2f})"
            )

        if state.get("wisdom_entry"):
            we = state["wisdom_entry"]
            system_content += (
                f"\n\n## Contextual wisdom you may weave in naturally:\n"
                f'"{we.get("content", "")}" — {we.get("author", "")}'
            )

        # Build the messages list
        messages: list[BaseMessage] = [SystemMessage(content=system_content)]
        messages.extend(state["messages"])

        try:
            response = await self._llm.ainvoke(messages)
            print("\n========== OPENAI RESPONSE ==========")
            print(response.content)
            print("=====================================\n")
            return {
                "final_response": response.content,
                "messages": [AIMessage(content=response.content)],
                "error": None,
            }
        except Exception as exc:
            logger.error("Response generator failed: %s", exc)
            fallback = (
                f"I'm here with you, {state.get('user_name', 'friend')}. "
                "I'm having a little difficulty right now, but I want you to know "
                "you're not alone. Could you share a little more about what's on your mind?"
            )
            return {
                "final_response": fallback,
                "messages": [AIMessage(content=fallback)],
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Node: crisis_response_generator
    # ------------------------------------------------------------------

    async def crisis_response_generator(self, state: AgentState) -> dict:
        """
        Generate a compassionate, safety-focused response when crisis
        signals are detected. Always includes professional resources.
        """
        from app.ai.prompts.templates import build_crisis_prompt

        resources = state.get("crisis_resources", [])
        prompt = build_crisis_prompt(
            user_name=state.get("user_name", "friend"),
            risk_level=state.get("risk_level", "high"),
            resources=resources,
        )

        system_content = SERENITY_SYSTEM_PROMPT + (
            "\n\n## CRITICAL: Crisis protocol active. "
            "Respond with warmth, take the user's distress seriously, "
            "do not dismiss or minimize, and always provide professional resources. "
            "Never leave the user feeling alone."
        )

        try:
            response = await self._llm.ainvoke(
                [
                    SystemMessage(content=system_content),
                    HumanMessage(content=prompt),
                ]
            )
            return {
                "final_response": response.content,
                "messages": [AIMessage(content=response.content)],
                "error": None,
            }
        except Exception as exc:
            logger.error("Crisis response generator failed: %s", exc)
            emergency = (
                "I hear you, and what you're feeling matters deeply. "
                "Please reach out to a crisis line right now — they are there for you:\n"
                "🇺🇸 988 Suicide & Crisis Lifeline: call or text **988**\n"
                "🌐 International Association for Suicide Prevention: https://www.iasp.info/resources/Crisis_Centres/\n\n"
                "You are not alone. I'm here."
            )
            return {
                "final_response": emergency,
                "messages": [AIMessage(content=emergency)],
                "error": str(exc),
            }

    # ------------------------------------------------------------------
    # Node: memory_updater
    # ------------------------------------------------------------------

    async def memory_updater(self, state: AgentState) -> dict:
        """
        Summarise the conversation and persist key memories.
        Runs as the final node after response generation.
        """
        try:
            await self._memory.store_conversation(
                user_id=state["user_id"],
                messages=list(state["messages"]),
                summary=state.get("memory_summary", ""),
            )
            return {"error": None}
        except Exception as exc:
            logger.error("Memory updater failed: %s", exc)
            return {"error": str(exc)}

    # ------------------------------------------------------------------
    # Helpers
    # ------------------------------------------------------------------

    @staticmethod
    def _get_last_human(messages: Sequence[BaseMessage]) -> Optional[HumanMessage]:
        for msg in reversed(messages):
            if isinstance(msg, HumanMessage):
                return msg
        return None


# ---------------------------------------------------------------------------
# Conditional edge functions
# ---------------------------------------------------------------------------


def route_after_router(state: AgentState) -> str:
    """Decide which node to visit after the router."""
    route = state.get("route", "normal")
    if route == "crisis":
        return "crisis_checker"
    return "emotional_analyzer"


def route_after_crisis_checker(state: AgentState) -> str:
    """If risk is high/critical go to crisis response, else continue normally."""
    risk = state.get("risk_level", "none")
    if risk in ("high", "critical"):
        return "crisis_response_generator"
    return "emotional_analyzer"


def route_after_emotional_analyzer(state: AgentState) -> str:
    """After emotion classification, retrieve memories."""
    return "memory_retriever"


def route_after_memory_retriever(state: AgentState) -> str:
    """Decide whether to fetch wisdom or go straight to response generation."""
    route = state.get("route", "normal")
    if route == "wisdom":
        return "wisdom_fetcher"
    return "response_generator"


# ---------------------------------------------------------------------------
# Graph builder
# ---------------------------------------------------------------------------


class AIAgentGraph:
    """
    Compiled LangGraph state machine for the AI Companion.

    Usage:
        graph = AIAgentGraph(...)
        await graph.initialize()
        result = await graph.invoke(initial_state)
    """

    def __init__(
        self,
        db,
        redis,
    ) -> None:
        self._db = db
        self._redis = redis
        self._graph = None

    async def initialize(self) -> None:
        """Build and compile the state machine graph."""
        llm = ChatOpenAI(
            model=settings.OPENAI_PRIMARY_MODEL,
            temperature=0.75,
            streaming=True,
            api_key=settings.OPENAI_API_KEY,
        )
        fast_llm = ChatOpenAI(
            model=settings.OPENAI_FAST_MODEL,
            temperature=0.6,
            streaming=False,
            api_key=settings.OPENAI_API_KEY,
        )

        memory_manager = MemoryManager(db=self._db, redis=self._redis)
        emotion_classifier = EmotionClassifier(redis=self._redis)
        crisis_detector = CrisisDetector(llm=fast_llm)
        wisdom_retriever = WisdomRetriever(db=self._db)

        nodes = GraphNodes(
            llm=llm,
            fast_llm=fast_llm,
            memory_manager=memory_manager,
            emotion_classifier=emotion_classifier,
            crisis_detector=crisis_detector,
            wisdom_retriever=wisdom_retriever,
        )

        # Build the graph
        builder = StateGraph(AgentState)

        # Register nodes
        builder.add_node("router", nodes.router)
        builder.add_node("crisis_checker", nodes.crisis_checker)
        builder.add_node("emotional_analyzer", nodes.emotional_analyzer)
        builder.add_node("memory_retriever", nodes.memory_retriever)
        builder.add_node("wisdom_fetcher", nodes.wisdom_fetcher)
        builder.add_node("response_generator", nodes.response_generator)
        builder.add_node("crisis_response_generator", nodes.crisis_response_generator)
        builder.add_node("memory_updater", nodes.memory_updater)

        # Entry point
        builder.set_entry_point("router")

        # Conditional edges
        builder.add_conditional_edges(
            "router",
            route_after_router,
            {
                "crisis_checker": "crisis_checker",
                "emotional_analyzer": "emotional_analyzer",
            },
        )
        builder.add_conditional_edges(
            "crisis_checker",
            route_after_crisis_checker,
            {
                "crisis_response_generator": "crisis_response_generator",
                "emotional_analyzer": "emotional_analyzer",
            },
        )
        builder.add_edge("emotional_analyzer", "memory_retriever")
        builder.add_conditional_edges(
            "memory_retriever",
            route_after_memory_retriever,
            {
                "wisdom_fetcher": "wisdom_fetcher",
                "response_generator": "response_generator",
            },
        )
        builder.add_edge("wisdom_fetcher", "response_generator")
        builder.add_edge("response_generator", "memory_updater")
        builder.add_edge("crisis_response_generator", "memory_updater")
        builder.add_edge("memory_updater", END)

        # Compile
        checkpointer = await self._build_checkpointer()
        self._graph = builder.compile(checkpointer=checkpointer)
        logger.info("LangGraph agent compiled successfully.")

    async def invoke(self, initial_state: AgentState) -> AgentState:
        """Run the graph to completion and return the final state."""
        if self._graph is None:
            raise RuntimeError("Graph not initialized. Call initialize() first.")

        config = {"configurable": {"thread_id": initial_state["session_id"]}}
        return await self._graph.ainvoke(initial_state, config=config)

    async def astream(self, initial_state: AgentState):
        """Stream intermediate states during graph execution."""
        if self._graph is None:
            raise RuntimeError("Graph not initialized. Call initialize() first.")

        config = {"configurable": {"thread_id": initial_state["session_id"]}}
        async for event in self._graph.astream_events(
            initial_state, config=config, version="v2"
        ):
            yield event

    async def _build_checkpointer(self) -> Optional[BaseCheckpointSaver]:
        """
        Build a Redis-backed checkpointer for fault-tolerant graph execution.
        Falls back to in-memory if Redis is unavailable.
        """
        try:
            from langgraph.checkpoint.redis.aio import AsyncRedisSaver

            checkpointer = AsyncRedisSaver.from_conn_info(
                host=settings.REDIS_HOST,
                port=settings.REDIS_PORT,
                db=settings.REDIS_DB,
                password=settings.REDIS_PASSWORD or None,
            )
            await checkpointer.asetup()
            logger.info("Redis checkpointer initialised for LangGraph.")
            return checkpointer
        except Exception as exc:
            logger.warning(
                "Redis checkpointer unavailable (%s), falling back to MemorySaver.",
                exc,
            )
            from langgraph.checkpoint.memory import MemorySaver

            return MemorySaver()
