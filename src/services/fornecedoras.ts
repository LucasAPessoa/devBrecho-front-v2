import { api } from "@/lib/api";
import type {
    Fornecedora,
    FornecedoraDetalhe,
    FornecedoraInput,
    FornecedoraListItem,
} from "@/types/api";

export async function listarFornecedoras(
    busca = "",
): Promise<FornecedoraListItem[]> {
    const { data } = await api.get<FornecedoraListItem[]>("/fornecedoras", {
        params: busca ? { busca } : undefined,
    });
    return data;
}

export async function obterFornecedora(
    id: number,
): Promise<FornecedoraDetalhe> {
    const { data } = await api.get<FornecedoraDetalhe>(`/fornecedoras/${id}`);
    return data;
}

export async function criarFornecedora(
    input: FornecedoraInput,
): Promise<Fornecedora> {
    const { data } = await api.post<Fornecedora>("/fornecedoras", input);
    return data;
}

export async function atualizarFornecedora(
    id: number,
    input: FornecedoraInput,
): Promise<Fornecedora> {
    const { data } = await api.put<Fornecedora>(`/fornecedoras/${id}`, input);
    return data;
}

export async function excluirFornecedora(id: number): Promise<void> {
    await api.delete(`/fornecedoras/${id}`);
}
