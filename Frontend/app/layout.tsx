import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";

export const metadata: Metadata = {
    title: "Cortex - Transparent AI Reasoning Interface",
    description: "Experience AI that shows its thinking. Watch the reasoning process unfold in real-time.",
    keywords: ["AI", "reasoning", "transparent", "chat", "assistant"],
    authors: [{ name: "Cortex" }],
    openGraph: {
        title: "Cortex - Transparent AI Reasoning",
        description: "Experience AI that shows its thinking",
        type: "website",
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body>
                <ThemeProvider>
                    <AuthProvider>
                        {children}
                    </AuthProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
