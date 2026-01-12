from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
import json

from src.database import get_db
from src.auth.routes import get_current_user
from src.models import User, MessageRole
from src.chat.schemas import (
    ConversationCreate,
    ConversationResponse,
    ConversationWithMessages,
    MessageResponse,
    ChatRequest,
    AVAILABLE_MODELS,
    AvailableModel
)
from src.chat.services import (
    create_conversation,
    get_conversations,
    get_conversation,
    get_conversation_messages,
    add_message,
    update_conversation_title,
    delete_conversation,
    stream_chat_response,
    build_messages_for_api
)

router = APIRouter()


@router.get("/models", response_model=List[AvailableModel])
async def list_models():
    """Get list of available models."""
    return AVAILABLE_MODELS


@router.post("/conversations", response_model=ConversationResponse)
async def create_new_conversation(
    data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new conversation."""
    conversation = await create_conversation(
        db,
        user_id=current_user.id,
        title=data.title,
        model=data.model
    )
    return conversation


@router.get("/conversations", response_model=List[ConversationResponse])
async def list_conversations(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get all conversations for the current user."""
    conversations = await get_conversations(db, current_user.id)
    return conversations


@router.get("/conversations/{conversation_id}", response_model=ConversationWithMessages)
async def get_conversation_detail(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get a conversation with its messages."""
    conversation = await get_conversation(db, conversation_id, current_user.id)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    messages = await get_conversation_messages(db, conversation_id)
    
    return ConversationWithMessages(
        id=conversation.id,
        title=conversation.title,
        model=conversation.model,
        created_at=conversation.created_at,
        updated_at=conversation.updated_at,
        messages=[MessageResponse(
            id=msg.id,
            role=msg.role,
            content=msg.content,
            thinking=msg.thinking,
            created_at=msg.created_at
        ) for msg in messages]
    )


@router.delete("/conversations/{conversation_id}")
async def delete_conversation_endpoint(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Delete a conversation."""
    success = await delete_conversation(db, conversation_id, current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    return {"message": "Conversation deleted"}


@router.post("/stream")
async def stream_chat(
    request: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Stream a chat response using Server-Sent Events."""
    # Verify conversation exists and belongs to user
    conversation = await get_conversation(db, request.conversation_id, current_user.id)
    if not conversation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found"
        )
    
    # Use provided model or conversation default
    model = request.model or conversation.model
    
    # Save user message
    await add_message(db, request.conversation_id, MessageRole.USER, request.message)
    
    # Get conversation history
    messages = await get_conversation_messages(db, request.conversation_id)
    api_messages = build_messages_for_api(messages)
    
    # If this is the first message, update conversation title based on it
    if len(messages) == 1:
        title = request.message[:50] + "..." if len(request.message) > 50 else request.message
        await update_conversation_title(db, conversation, title)
    
    async def generate():
        full_response = ""
        thinking_content = ""
        answer_content = ""
        in_thinking = False
        
        async for chunk in stream_chat_response(api_messages, model):
            full_response += chunk
            
            # Track thinking vs answer content
            if "<thinking>" in chunk:
                in_thinking = True
            if "</thinking>" in chunk:
                in_thinking = False
            
            if in_thinking:
                thinking_content += chunk
            else:
                answer_content += chunk
            
            # Send as SSE
            yield f"data: {json.dumps({'text': chunk})}\n\n"
        
        # Parse final thinking and answer
        thinking_final = ""
        answer_final = full_response
        
        if "<thinking>" in full_response and "</thinking>" in full_response:
            start = full_response.find("<thinking>") + len("<thinking>")
            end = full_response.find("</thinking>")
            thinking_final = full_response[start:end].strip()
            answer_final = full_response[end + len("</thinking>"):].strip()
        
        # Save assistant message
        await add_message(
            db,
            request.conversation_id,
            MessageRole.ASSISTANT,
            answer_final,
            thinking_final if thinking_final else None
        )
        
        yield f"data: {json.dumps({'done': True})}\n\n"
    
    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        }
    )
