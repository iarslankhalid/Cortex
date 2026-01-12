from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List
from enum import Enum


class ModelProvider(str, Enum):
    ANTHROPIC = "anthropic"
    OPENAI = "openai"
    GEMINI = "gemini"


class AvailableModel(BaseModel):
    id: str
    name: str
    provider: ModelProvider


# Available models configuration
AVAILABLE_MODELS = [
    AvailableModel(id="claude-3-5-sonnet-20241022", name="Claude 3.5 Sonnet", provider=ModelProvider.ANTHROPIC),
    AvailableModel(id="claude-3-opus-20240229", name="Claude 3 Opus", provider=ModelProvider.ANTHROPIC),
    AvailableModel(id="claude-3-haiku-20240307", name="Claude 3 Haiku", provider=ModelProvider.ANTHROPIC),
    # Future models - uncomment when ready
    # AvailableModel(id="gpt-4o", name="GPT-4o", provider=ModelProvider.OPENAI),
    # AvailableModel(id="gpt-4-turbo", name="GPT-4 Turbo", provider=ModelProvider.OPENAI),
    # AvailableModel(id="gemini-1.5-pro", name="Gemini 1.5 Pro", provider=ModelProvider.GEMINI),
]


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"


class ChatMessage(BaseModel):
    role: MessageRole
    content: str
    thinking: Optional[str] = None


class MessageResponse(BaseModel):
    id: str
    role: MessageRole
    content: str
    thinking: Optional[str]
    created_at: datetime
    
    class Config:
        from_attributes = True


class ConversationCreate(BaseModel):
    title: Optional[str] = "New Conversation"
    model: str = "claude-3-5-sonnet-20241022"


class ConversationResponse(BaseModel):
    id: str
    title: str
    model: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class ConversationWithMessages(ConversationResponse):
    messages: List[MessageResponse] = []


class ChatRequest(BaseModel):
    conversation_id: str
    message: str
    model: Optional[str] = None  # Override conversation model for this request
