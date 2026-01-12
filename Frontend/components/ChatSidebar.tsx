"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { api } from "@/utils/api";
import { useChatStore } from "@/utils/chatStore";
import styles from "./ChatSidebar.module.css";

interface Conversation {
    id: string;
    title: string;
    model: string;
    created_at: string;
    updated_at: string;
}

export default function ChatSidebar() {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { token, user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { currentConversationId, setCurrentConversationId, triggerRefresh, refreshKey } = useChatStore();

    const fetchConversations = useCallback(async () => {
        if (!token) return;
        try {
            const data = await api.get<Conversation[]>("/chat/conversations", token);
            setConversations(data);
        } catch (error) {
            console.error("Failed to fetch conversations:", error);
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchConversations();
    }, [fetchConversations, refreshKey]);

    const handleNewChat = async () => {
        if (!token) return;
        try {
            const conversation = await api.post<Conversation>(
                "/chat/conversations",
                { title: "New Conversation" },
                token
            );
            setConversations((prev) => [conversation, ...prev]);
            setCurrentConversationId(conversation.id);
        } catch (error) {
            console.error("Failed to create conversation:", error);
        }
    };

    const handleDeleteConversation = async (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!token) return;
        try {
            await api.delete(`/chat/conversations/${id}`, token);
            setConversations((prev) => prev.filter((c) => c.id !== id));
            if (currentConversationId === id) {
                setCurrentConversationId(null);
            }
        } catch (error) {
            console.error("Failed to delete conversation:", error);
        }
    };

    return (
        <aside className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ""}`}>
            <div className={styles.header}>
                {!isCollapsed && <span className={styles.logo}>Cortex</span>}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className={styles.collapseButton}
                    aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
                >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        {isCollapsed ? (
                            <polyline points="9 18 15 12 9 6" />
                        ) : (
                            <polyline points="15 18 9 12 15 6" />
                        )}
                    </svg>
                </button>
            </div>

            <button onClick={handleNewChat} className={styles.newChatButton}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                {!isCollapsed && <span>New chat</span>}
            </button>

            <div className={styles.conversationList}>
                {isLoading ? (
                    <div className={styles.loadingList}>
                        {!isCollapsed && <span>Loading...</span>}
                    </div>
                ) : conversations.length === 0 ? (
                    <div className={styles.emptyState}>
                        {!isCollapsed && <span>No conversations yet</span>}
                    </div>
                ) : (
                    conversations.map((conv) => (
                        <button
                            key={conv.id}
                            onClick={() => setCurrentConversationId(conv.id)}
                            className={`${styles.conversationItem} ${currentConversationId === conv.id ? styles.active : ""
                                }`}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                            </svg>
                            {!isCollapsed && (
                                <>
                                    <span className={styles.conversationTitle}>{conv.title}</span>
                                    <button
                                        onClick={(e) => handleDeleteConversation(conv.id, e)}
                                        className={styles.deleteButton}
                                        aria-label="Delete conversation"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                            <polyline points="3 6 5 6 21 6" />
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        </svg>
                                    </button>
                                </>
                            )}
                        </button>
                    ))
                )}
            </div>

            <div className={styles.footer}>
                <button onClick={toggleTheme} className={styles.footerButton}>
                    {theme === "dark" ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="5" />
                            <line x1="12" y1="1" x2="12" y2="3" />
                            <line x1="12" y1="21" x2="12" y2="23" />
                            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                            <line x1="1" y1="12" x2="3" y2="12" />
                            <line x1="21" y1="12" x2="23" y2="12" />
                            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                        </svg>
                    ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                        </svg>
                    )}
                    {!isCollapsed && <span>{theme === "dark" ? "Light mode" : "Dark mode"}</span>}
                </button>

                <button onClick={logout} className={styles.footerButton}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    {!isCollapsed && <span>Log out</span>}
                </button>
            </div>
        </aside>
    );
}
