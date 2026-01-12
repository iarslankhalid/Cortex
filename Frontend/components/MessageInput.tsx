"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./MessageInput.module.css";

interface Model {
    id: string;
    name: string;
    provider: string;
}

interface MessageInputProps {
    onSend: (message: string) => void;
    onStop: () => void;
    isStreaming: boolean;
    models: Model[];
    selectedModel: string;
    onModelChange: (model: string) => void;
}

export default function MessageInput({
    onSend,
    onStop,
    isStreaming,
    models,
    selectedModel,
    onModelChange,
}: MessageInputProps) {
    const [message, setMessage] = useState("");
    const [showModelSelector, setShowModelSelector] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const modelSelectorRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (
                modelSelectorRef.current &&
                !modelSelectorRef.current.contains(e.target as Node)
            ) {
                setShowModelSelector(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSubmit = () => {
        if (message.trim() && !isStreaming) {
            onSend(message);
            setMessage("");
            if (textareaRef.current) {
                textareaRef.current.style.height = "auto";
            }
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);
        const textarea = e.target;
        textarea.style.height = "auto";
        textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    };

    const selectedModelName = models.find((m) => m.id === selectedModel)?.name || "Select model";

    return (
        <div className={styles.inputWrapper}>
            <div className={styles.inputContainer}>
                <div className={styles.inputRow}>
                    <button className={styles.attachButton} aria-label="Attach file">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <line x1="12" y1="5" x2="12" y2="19" />
                            <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                    </button>

                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={handleInput}
                        onKeyDown={handleKeyDown}
                        placeholder="Message Cortex..."
                        className={styles.textarea}
                        rows={1}
                        disabled={isStreaming}
                    />

                    {isStreaming ? (
                        <button onClick={onStop} className={styles.stopButton} aria-label="Stop">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                <rect x="6" y="6" width="12" height="12" rx="2" />
                            </svg>
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            className={`${styles.sendButton} ${message.trim() ? styles.active : ""}`}
                            disabled={!message.trim()}
                            aria-label="Send message"
                        >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <line x1="22" y1="2" x2="11" y2="13" />
                                <polygon points="22 2 15 22 11 13 2 9 22 2" />
                            </svg>
                        </button>
                    )}
                </div>

                <div className={styles.bottomRow}>
                    <div className={styles.modelSelector} ref={modelSelectorRef}>
                        <button
                            onClick={() => setShowModelSelector(!showModelSelector)}
                            className={styles.modelButton}
                        >
                            <span>{selectedModelName}</span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </button>

                        {showModelSelector && (
                            <div className={styles.modelDropdown}>
                                {models.map((model) => (
                                    <button
                                        key={model.id}
                                        onClick={() => {
                                            onModelChange(model.id);
                                            setShowModelSelector(false);
                                        }}
                                        className={`${styles.modelOption} ${selectedModel === model.id ? styles.selected : ""
                                            }`}
                                    >
                                        <span className={styles.modelName}>{model.name}</span>
                                        <span className={styles.modelProvider}>{model.provider}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
