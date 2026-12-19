import {
    AxiosError,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from "axios";

import { api } from "@/lib/api";

export interface MockResposta {
    status?: number;
    data?: unknown;
}

type Handler = (config: InternalAxiosRequestConfig) => MockResposta;

/**
 * Troca o adapter do axios por respostas fixas, para os testes passarem pelos
 * interceptors reais (token, 401, formato de erro da API).
 * Chave: "GET /bolsas" (rota relativa ao baseURL, sem query string).
 */
export function mockApi(handlers: Record<string, Handler | MockResposta>) {
    const chamadas: InternalAxiosRequestConfig[] = [];
    api.defaults.adapter = async (config) => {
        chamadas.push(config);
        const rota = `${(config.method ?? "get").toUpperCase()} ${(config.url ?? "").split("?")[0]}`;
        const handler = handlers[rota];
        if (!handler) throw new Error(`Rota sem mock: ${rota}`);
        const { status = 200, data } =
            typeof handler === "function" ? handler(config) : handler;
        const response: AxiosResponse = {
            data,
            status,
            statusText: String(status),
            headers: {},
            config,
        };
        if (status >= 400) {
            throw new AxiosError(
                `Request failed with status code ${status}`,
                AxiosError.ERR_BAD_REQUEST,
                config,
                null,
                response,
            );
        }
        return response;
    };
    return chamadas;
}
