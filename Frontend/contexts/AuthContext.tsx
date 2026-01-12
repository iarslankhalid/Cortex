"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api } from "@/utils/api";

interface User {
    id: string;
    email: string;
    name: string | null;
    created_at: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    signup: (email: string, password: string, name?: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUser = useCallback(async (authToken: string) => {
        try {
            const userData = await api.get<User>("/auth/me", authToken);
            setUser(userData);
            return true;
        } catch (error) {
            console.error("Failed to fetch user:", error);
            localStorage.removeItem("token");
            setToken(null);
            return false;
        }
    }, []);

    useEffect(() => {
        const savedToken = localStorage.getItem("token");
        if (savedToken) {
            setToken(savedToken);
            fetchUser(savedToken).finally(() => setIsLoading(false));
        } else {
            setIsLoading(false);
        }
    }, [fetchUser]);

    const login = async (email: string, password: string) => {
        const response = await api.post<{ access_token: string }>("/auth/login", {
            email,
            password,
        });

        const { access_token } = response;
        localStorage.setItem("token", access_token);
        setToken(access_token);
        await fetchUser(access_token);
    };

    const signup = async (email: string, password: string, name?: string) => {
        const response = await api.post<{ access_token: string }>("/auth/signup", {
            email,
            password,
            name,
        });

        const { access_token } = response;
        localStorage.setItem("token", access_token);
        setToken(access_token);
        await fetchUser(access_token);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isLoading,
                isAuthenticated: !!user,
                login,
                signup,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
