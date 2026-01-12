import { create } from "zustand";

interface ChatStore {
    currentConversationId: string | null;
    setCurrentConversationId: (id: string | null) => void;
    refreshKey: number;
    triggerRefresh: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
    currentConversationId: null,
    setCurrentConversationId: (id) => set({ currentConversationId: id }),
    refreshKey: 0,
    triggerRefresh: () => set((state) => ({ refreshKey: state.refreshKey + 1 })),
}));
