import { api } from "@/lib/api";
import type {
    Bolsa,
    BolsaInput,
    BolsaStatus,
    BolsasFiltro,
    BolsaUpdateInput,
} from "@/types/api";

export async function listarBolsas(
    filtro: BolsasFiltro = {},
): Promise<Bolsa[]> {
    const params: Record<string, string> = {};
    if (filtro.busca) params.busca = filtro.busca;
    if (filtro.status) params.status = filtro.status;
    if (filtro.situacao) params.situacao = filtro.situacao;
    if (filtro.setorId) params.setorId = String(filtro.setorId);
    params.arquivadas = String(filtro.arquivadas ?? false);
    const { data } = await api.get<Bolsa[]>("/bolsas", { params });
    return data;
}

export async function obterBolsa(id: number): Promise<Bolsa> {
    const { data } = await api.get<Bolsa>(`/bolsas/${id}`);
    return data;
}

export async function criarBolsa(input: BolsaInput): Promise<Bolsa> {
    const { data } = await api.post<Bolsa>("/bolsas", input);
    return data;
}

export async function atualizarBolsa(
    id: number,
    input: BolsaUpdateInput,
): Promise<Bolsa> {
    const { data } = await api.put<Bolsa>(`/bolsas/${id}`, input);
    return data;
}

export async function mudarStatusBolsa(
    id: number,
    status: BolsaStatus,
): Promise<Bolsa> {
    const { data } = await api.patch<Bolsa>(`/bolsas/${id}/status`, { status });
    return data;
}

export async function arquivarBolsa(id: number): Promise<Bolsa> {
    const { data } = await api.patch<Bolsa>(`/bolsas/${id}/arquivar`);
    return data;
}

export async function desarquivarBolsa(id: number): Promise<Bolsa> {
    const { data } = await api.patch<Bolsa>(`/bolsas/${id}/desarquivar`);
    return data;
}

export async function excluirBolsa(id: number): Promise<void> {
    await api.delete(`/bolsas/${id}`);
}
