from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import List, Optional, AsyncGenerator
from anthropic import AsyncAnthropic
from dotenv import load_dotenv
import os

from src.models import Conversation, Message, MessageRole

load_dotenv()

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")

# System prompt for Cortex - instructs the model to show its thinking
CORTEX_SYSTEM_PROMPT = """You are Cortex, a helpful AI assistant. Before answering the user, you must perform a comprehensive analysis of the request. Output your internal reasoning inside <thinking> tags. Close the tags with </thinking> before providing the final answer to the user.

Example format:
<thinking>
[Your detailed reasoning process here]
</thinking>
[Your final answer here]

Always use this format for every response."""


async def create_conversation(
    db: AsyncSession,
    user_id: str,
    title: str = "New Conversation",
    model: str = "claude-3-5-sonnet-20241022"
) -> Conversation:
    """Create a new conversation."""
    conversation = Conversation(
        user_id=user_id,
        title=title,
        model=model
    )
    db.add(conversation)
    await db.flush()
    await db.refresh(conversation)
    return conversation


async def get_conversations(db: AsyncSession, user_id: str) -> List[Conversation]:
    """Get all conversations for a user."""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.user_id == user_id)
        .order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()


async def get_conversation(db: AsyncSession, conversation_id: str, user_id: str) -> Optional[Conversation]:
    """Get a conversation by ID."""
    result = await db.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .where(Conversation.user_id == user_id)
    )
    return result.scalar_one_or_none()


async def get_conversation_messages(db: AsyncSession, conversation_id: str) -> List[Message]:
    """Get all messages for a conversation."""
    result = await db.execute(
        select(Message)
        .where(Message.conversation_id == conversation_id)
        .order_by(Message.created_at)
    )
    return result.scalars().all()


async def add_message(
    db: AsyncSession,
    conversation_id: str,
    role: MessageRole,
    content: str,
    thinking: Optional[str] = None
) -> Message:
    """Add a message to a conversation."""
    message = Message(
        conversation_id=conversation_id,
        role=role,
        content=content,
        thinking=thinking
    )
    db.add(message)
    await db.flush()
    await db.refresh(message)
    return message


async def update_conversation_title(
    db: AsyncSession,
    conversation: Conversation,
    title: str
) -> Conversation:
    """Update conversation title."""
    conversation.title = title
    await db.flush()
    await db.refresh(conversation)
    return conversation


async def delete_conversation(db: AsyncSession, conversation_id: str, user_id: str) -> bool:
    """Delete a conversation."""
    conversation = await get_conversation(db, conversation_id, user_id)
    if conversation:
        await db.delete(conversation)
        return True
    return False


async def stream_chat_response(
    messages: List[dict],
    model: str = "claude-3-5-sonnet-20241022"
) -> AsyncGenerator[str, None]:
    """Stream chat response from Anthropic."""
    client = AsyncAnthropic(api_key=ANTHROPIC_API_KEY)
    
    try:
        async with client.messages.stream(
            model=model,
            max_tokens=4096,
            system=CORTEX_SYSTEM_PROMPT,
            messages=messages
        ) as stream:
            async for text in stream.text_stream:
                yield text
    except Exception as e:
        yield f"\n\nError: {str(e)}"


def build_messages_for_api(messages: List[Message]) -> List[dict]:
    """Convert database messages to API format."""
    api_messages = []
    for msg in messages:
        # For assistant messages, include thinking if present
        if msg.role == MessageRole.ASSISTANT and msg.thinking:
            content = f"<thinking>{msg.thinking}</thinking>{msg.content}"
        else:
            content = msg.content
        
        api_messages.append({
            "role": msg.role.value,
            "content": content
        })
    return api_messages
