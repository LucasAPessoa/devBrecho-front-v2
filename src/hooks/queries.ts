import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { me } from "@/services/auth";
import { listarBolsas, obterBolsa } from "@/services/bolsas";
import { listarFornecedoras, obterFornecedora } from "@/services/fornecedoras";
import { obterDashboard, obterPrazos } from "@/services/painel";
import { listarSetores } from "@/services/setores";
import type { BolsasFiltro } from "@/types/api";

export const queryKeys = {
    me: ["me"] as const,
    dashboard: ["dashboard"] as const,
    prazos: ["prazos"] as const,
    bolsas: (filtro: BolsasFiltro) => ["bolsas", filtro] as const,
    bolsa: (id: number) => ["bolsa", id] as const,
    fornecedoras: (busca: string) => ["fornecedoras", busca] as const,
    fornecedora: (id: number) => ["fornecedora", id] as const,
    setores: ["setores"] as const,
};

export function useMe(enabled = true) {
    return useQuery({
        queryKey: queryKeys.me,
        queryFn: me,
        enabled,
        staleTime: 5 * 60_000,
    });
}

export function useDashboard() {
    return useQuery({ queryKey: queryKeys.dashboard, queryFn: obterDashboard });
}

export function usePrazos() {
    return useQuery({ queryKey: queryKeys.prazos, queryFn: obterPrazos });
}

export function useBolsas(filtro: BolsasFiltro) {
    return useQuery({
        queryKey: queryKeys.bolsas(filtro),
        queryFn: () => listarBolsas(filtro),
        placeholderData: keepPreviousData,
    });
}

export function useBolsa(id: number | null) {
    return useQuery({
        queryKey: queryKeys.bolsa(id ?? 0),
        queryFn: () => obterBolsa(id as number),
        enabled: id !== null,
    });
}

export function useFornecedoras(busca = "") {
    return useQuery({
        queryKey: queryKeys.fornecedoras(busca),
        queryFn: () => listarFornecedoras(busca),
        placeholderData: keepPreviousData,
    });
}

export function useFornecedora(id: number) {
    return useQuery({
        queryKey: queryKeys.fornecedora(id),
        queryFn: () => obterFornecedora(id),
        enabled: Number.isFinite(id) && id > 0,
    });
}

export function useSetores() {
    return useQuery({ queryKey: queryKeys.setores, queryFn: listarSetores });
}
