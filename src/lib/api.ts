import axios, { AxiosError } from "axios";

import { clearToken, getToken } from "@/lib/auth-storage";
import type { ApiErrorBody } from "@/types/api";

/**
 * VITE_API_BASE_URL é a URL da API SEM o sufixo /api.
 * Ex.: "https://devbrecho-api.vercel.app" → chamadas em ".../api/bolsas".
 */
export function apiBaseUrl(
    raw = import.meta.env.VITE_API_BASE_URL ?? "",
): string {
    return `${String(raw).replace(/\/+$/, "")}/api`;
}

export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details?: unknown;

    constructor(
        message: string,
        status: number,
        code: string,
        details?: unknown,
    ) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.code = code;
        this.details = details;
    }
}

const MENSAGEM_SEM_CONEXAO =
    "Não foi possível falar com o servidor. Verifique a conexão e tente de novo.";
const MENSAGEM_GENERICA = "Algo deu errado. Tente de novo em instantes.";

function isApiErrorBody(data: unknown): data is ApiErrorBody {
    if (typeof data !== "object" || data === null || !("error" in data)) {
        return false;
    }
    const error = (data as { error: unknown }).error;
    return (
        typeof error === "object" &&
        error !== null &&
        typeof (error as { message?: unknown }).message === "string"
    );
}

export function toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error;
    if (error instanceof AxiosError) {
        const response = error.response;
        if (!response) return new ApiError(MENSAGEM_SEM_CONEXAO, 0, "NETWORK");
        if (isApiErrorBody(response.data)) {
            const { code, message, details } = response.data.error;
            return new ApiError(message, response.status, code, details);
        }
        return new ApiError(MENSAGEM_GENERICA, response.status, "UNKNOWN");
    }
    return new ApiError(MENSAGEM_GENERICA, 0, "UNKNOWN");
}

/** Mensagem pronta para o usuário (sempre a da API quando existir). */
export function getErrorMessage(error: unknown): string {
    return toApiError(error).message;
}

let unauthorizedHandler: (() => void) | null = null;

/** O AuthProvider registra aqui o que fazer quando a sessão expira. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
    unauthorizedHandler = handler;
}

export const api = axios.create({ baseURL: apiBaseUrl() });

api.interceptors.request.use((config) => {
    const token = getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
        const apiError = toApiError(error);
        const url =
            error instanceof AxiosError ? (error.config?.url ?? "") : "";
        // 401 no login é "senha errada", não sessão expirada.
        if (apiError.status === 401 && !url.includes("/auth/login")) {
            clearToken();
            if (unauthorizedHandler) {
                unauthorizedHandler();
            } else {
                const from = window.location.pathname + window.location.search;
                window.location.assign(
                    `/login?from=${encodeURIComponent(from)}`,
                );
            }
        }
        return Promise.reject(apiError);
    },
);
