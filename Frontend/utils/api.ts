const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message);
        this.name = "ApiError";
    }
}

async function handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: "An error occurred" }));
        throw new ApiError(response.status, error.detail || "An error occurred");
    }
    return response.json();
}

export const api = {
    async get<T>(endpoint: string, token?: string | null): Promise<T> {
        const headers: HeadersInit = {
            "Content-Type": "application/json",
        };

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "GET",
            headers,
        });

        return handleResponse<T>(response);
    },

    async post<T>(endpoint: string, data: unknown, token?: string | null): Promise<T> {
        const headers: HeadersInit = {
            "Content-Type": "application/json",
        };

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "POST",
            headers,
            body: JSON.stringify(data),
        });

        return handleResponse<T>(response);
    },

    async delete<T>(endpoint: string, token?: string | null): Promise<T> {
        const headers: HeadersInit = {
            "Content-Type": "application/json",
        };

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method: "DELETE",
            headers,
        });

        return handleResponse<T>(response);
    },

    streamChat(
        conversationId: string,
        message: string,
        token: string,
        model?: string,
        onChunk: (text: string) => void = () => { },
        onDone: () => void = () => { },
        onError: (error: Error) => void = () => { }
    ): AbortController {
        const controller = new AbortController();

        const body: { conversation_id: string; message: string; model?: string } = {
            conversation_id: conversationId,
            message,
        };

        if (model) {
            body.model = model;
        }

        fetch(`${API_BASE_URL}/chat/stream`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify(body),
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error("Failed to stream chat");
                }

                const reader = response.body?.getReader();
                const decoder = new TextDecoder();

                if (!reader) {
                    throw new Error("No reader available");
                }

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    const chunk = decoder.decode(value, { stream: true });
                    const lines = chunk.split("\n");

                    for (const line of lines) {
                        if (line.startsWith("data: ")) {
                            try {
                                const data = JSON.parse(line.slice(6));
                                if (data.done) {
                                    onDone();
                                } else if (data.text) {
                                    onChunk(data.text);
                                }
                            } catch {
                                // Ignore parse errors for incomplete chunks
                            }
                        }
                    }
                }
            })
            .catch((error) => {
                if (error.name !== "AbortError") {
                    onError(error);
                }
            });

        return controller;
    },
};

export { ApiError };
