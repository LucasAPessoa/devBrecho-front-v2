import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import { AppRoutes } from "@/App";
import { AuthProvider } from "@/auth/auth-context";
import { Toaster } from "@/components/ui/sonner";
import { createQueryClient } from "@/lib/query-client";
import { ThemeProvider } from "@/theme/theme-provider";

const queryClient = createQueryClient();
const root = document.getElementById("root");
if (!root) throw new Error("#root não encontrado");

createRoot(root).render(
    <StrictMode>
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <BrowserRouter
                    future={{
                        v7_startTransition: true,
                        v7_relativeSplatPath: true,
                    }}
                >
                    <AuthProvider>
                        <AppRoutes />
                    </AuthProvider>
                </BrowserRouter>
                <Toaster position="top-center" />
            </QueryClientProvider>
        </ThemeProvider>
    </StrictMode>,
);
