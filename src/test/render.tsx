import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, useLocation } from "react-router-dom";

import { AuthProvider } from "@/auth/auth-context";
import { ThemeProvider } from "@/theme/theme-provider";

let ultimaLocalizacao = "";

function Localizacao() {
    const location = useLocation();
    ultimaLocalizacao = location.pathname + location.search;
    return null;
}

/** Caminho atual do MemoryRouter no último render. */
export function localizacaoAtual() {
    return ultimaLocalizacao;
}

export function renderApp(
    ui: ReactElement,
    { rota = "/" }: { rota?: string } = {},
) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    });
    return render(
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <MemoryRouter
                    initialEntries={[rota]}
                    future={{
                        v7_startTransition: true,
                        v7_relativeSplatPath: true,
                    }}
                >
                    <AuthProvider>
                        {ui}
                        <Localizacao />
                    </AuthProvider>
                </MemoryRouter>
            </QueryClientProvider>
        </ThemeProvider>,
    );
}
