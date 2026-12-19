import { useQueryClient } from "@tanstack/react-query";
import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import { setUnauthorizedHandler } from "@/lib/api";
import { clearToken, getToken, setToken } from "@/lib/auth-storage";
import { login as loginRequest } from "@/services/auth";
import type { LoginInput, Usuario } from "@/types/api";

interface AuthContextValue {
    token: string | null;
    login: (input: LoginInput) => Promise<Usuario>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const queryClient = useQueryClient();
    const [token, setTokenState] = useState<string | null>(() => getToken());

    const logout = useCallback(() => {
        clearToken();
        setTokenState(null);
        queryClient.clear();
    }, [queryClient]);

    const login = useCallback(
        async (input: LoginInput) => {
            const { token: novoToken, user } = await loginRequest(input);
            setToken(novoToken);
            queryClient.setQueryData(["me"], user);
            setTokenState(novoToken);
            return user;
        },
        [queryClient],
    );

    // Sessão expirada (401): o interceptor limpa o token e avisa aqui. O
    // RequireAuth então redireciona para /login com a rota de volta.
    useEffect(() => {
        setUnauthorizedHandler(logout);
        return () => setUnauthorizedHandler(null);
    }, [logout]);

    const value = useMemo(
        () => ({ token, login, logout }),
        [token, login, logout],
    );
    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth precisa estar dentro de <AuthProvider>");
    return ctx;
}
