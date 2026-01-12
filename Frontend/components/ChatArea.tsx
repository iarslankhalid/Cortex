"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/utils/api";
import { useChatStore } from "@/utils/chatStore";
import MessageInput from "./MessageInput";
import styles from "./ChatArea.module.css";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    thinking: string | null;
    created_at: string;
}

interface Model {
    id: string;
    name: string;
    provider: string;
}

export default function ChatArea() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    const [streamingContent, setStreamingContent] = useState("");
    const [models, setModels] = useState<Model[]>([]);
    const [selectedModel, setSelectedModel] = useState("claude-3-5-sonnet-20241022");
    const [expandedThinking, setExpandedThinking] = useState<Set<string>>(new Set());
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    const { token, user } = useAuth();
    const { currentConversationId, setCurrentConversationId, triggerRefresh } = useChatStore();

    const scrollToBottom = useCallback(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, []);

    // Fetch available models
    useEffect(() => {
        const fetchModels = async () => {
            if (!token) return;
            try {
                const data = await api.get<Model[]>("/chat/models", token);
                setModels(data);
            } catch (error) {
                console.error("Failed to fetch models:", error);
            }
        };
        fetchModels();
    }, [token]);

    // Fetch messages when conversation changes
    useEffect(() => {
        const fetchMessages = async () => {
            if (!token || !currentConversationId) {
                setMessages([]);
                return;
            }
            try {
                const data = await api.get<{ messages: Message[] }>(
                    `/chat/conversations/${currentConversationId}`,
                    token
                );
                setMessages(data.messages || []);
                setTimeout(scrollToBottom, 100);
            } catch (error) {
                console.error("Failed to fetch messages:", error);
            }
        };
        fetchMessages();
    }, [token, currentConversationId, scrollToBottom]);

    const handleSendMessage = async (content: string) => {
        if (!token || !content.trim()) return;

        // Create conversation if none selected
        let conversationId = currentConversationId;
        if (!conversationId) {
            try {
                const conversation = await api.post<{ id: string }>(
                    "/chat/conversations",
                    { title: content.slice(0, 50), model: selectedModel },
                    token
                );
                conversationId = conversation.id;
                setCurrentConversationId(conversationId);
                triggerRefresh();
            } catch (error) {
                console.error("Failed to create conversation:", error);
                return;
            }
        }

        // Add user message to UI
        const userMessage: Message = {
            id: `temp-${Date.now()}`,
            role: "user",
            content,
            thinking: null,
            created_at: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, userMessage]);
        setTimeout(scrollToBottom, 100);

        // Start streaming
        setIsStreaming(true);
        setStreamingContent("");

        abortControllerRef.current = api.streamChat(
            conversationId,
            content,
            token,
            selectedModel,
            (text) => {
                setStreamingContent((prev) => prev + text);
                scrollToBottom();
            },
            async () => {
                setIsStreaming(false);
                // Refresh messages to get the saved response
                try {
                    const data = await api.get<{ messages: Message[] }>(
                        `/chat/conversations/${conversationId}`,
                        token
                    );
                    setMessages(data.messages || []);
                    triggerRefresh();
                } catch (error) {
                    console.error("Failed to refresh messages:", error);
                }
                setStreamingContent("");
            },
            (error) => {
                console.error("Stream error:", error);
                setIsStreaming(false);
                setStreamingContent("");
            }
        );
    };

    const handleStopStream = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsStreaming(false);
        setStreamingContent("");
    };

    const toggleThinking = (messageId: string) => {
        setExpandedThinking((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(messageId)) {
                newSet.delete(messageId);
            } else {
                newSet.add(messageId);
            }
            return newSet;
        });
    };

    const parseStreamContent = (content: string) => {
        const thinkingMatch = content.match(/<thinking>([\s\S]*?)(<\/thinking>|$)/);
        const thinking = thinkingMatch ? thinkingMatch[1] : null;
        const answer = content.replace(/<thinking>[\s\S]*?(<\/thinking>|$)/, "").trim();
        const isThinkingComplete = content.includes("</thinking>");
        return { thinking, answer, isThinkingComplete };
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Good morning";
        if (hour < 18) return "Good afternoon";
        return "Good evening";
    };

    return (
        <div className={styles.chatArea}>
            <div className={styles.messagesContainer}>
                {messages.length === 0 && !isStreaming ? (
                    <div className={styles.emptyState}>
                        <h2 className={styles.greeting}>
                            {getGreeting()}{user?.name ? `, ${user.name}` : ""}
                        </h2>
                        <p className={styles.prompt}>How can I help you today?</p>
                    </div>
                ) : (
                    <div className={styles.messages}>
                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`${styles.message} ${styles[message.role]}`}
                            >
                                {message.role === "assistant" && message.thinking && (
                                    <div className={styles.thinkingBlock}>
                                        <button
                                            onClick={() => toggleThinking(message.id)}
                                            className={styles.thinkingToggle}
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="2"
                                                className={expandedThinking.has(message.id) ? styles.expanded : ""}
                                            >
                                                <polyline points="9 18 15 12 9 6" />
                                            </svg>
                                            <span>Thinking</span>
                                        </button>
                                        {expandedThinking.has(message.id) && (
                                            <pre className={styles.thinkingContent}>
                                                {message.thinking}
                                            </pre>
                                        )}
                                    </div>
                                )}
                                <div className={styles.messageContent}>
                                    {message.content}
                                </div>
                            </div>
                        ))}

                        {isStreaming && streamingContent && (
                            <div className={`${styles.message} ${styles.assistant}`}>
                                {(() => {
                                    const { thinking, answer, isThinkingComplete } = parseStreamContent(streamingContent);
                                    return (
                                        <>
                                            {thinking && (
                                                <div className={styles.thinkingBlock}>
                                                    <div className={styles.thinkingHeader}>
                                                        <svg
                                                            width="16"
                                                            height="16"
                                                            viewBox="0 0 24 24"
                                                            fill="none"
                                                            stroke="currentColor"
                                                            strokeWidth="2"
                                                            className={styles.thinkingIcon}
                                                        >
                                                            <circle cx="12" cy="12" r="10" />
                                                            <path d="M12 6v6l4 2" />
                                                        </svg>
                                                        <span>{isThinkingComplete ? "Thinking" : "Thinking..."}</span>
                                                    </div>
                                                    <pre className={styles.thinkingContent}>
                                                        {thinking}
                                                        {!isThinkingComplete && <span className={styles.cursor} />}
                                                    </pre>
                                                </div>
                                            )}
                                            {answer && (
                                                <div className={styles.messageContent}>
                                                    {answer}
                                                    {isThinkingComplete && <span className={styles.cursor} />}
                                                </div>
                                            )}
                                            {!thinking && !answer && (
                                                <div className={styles.messageContent}>
                                                    <span className={styles.cursor} />
                                                </div>
                                            )}
                                        </>
                                    );
                                })()}
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            <MessageInput
                onSend={handleSendMessage}
                onStop={handleStopStream}
                isStreaming={isStreaming}
                models={models}
                selectedModel={selectedModel}
                onModelChange={setSelectedModel}
            />
        </div>
    );
}
