import { api } from "@/lib/api";
import type { Setor, SetorComContagem, SetorInput } from "@/types/api";

export async function listarSetores(): Promise<SetorComContagem[]> {
    const { data } = await api.get<SetorComContagem[]>("/setores");
    return data;
}

export async function criarSetor(input: SetorInput): Promise<Setor> {
    const { data } = await api.post<Setor>("/setores", input);
    return data;
}

export async function atualizarSetor(
    id: number,
    input: SetorInput,
): Promise<Setor> {
    const { data } = await api.put<Setor>(`/setores/${id}`, input);
    return data;
}

export async function alterarAtivoSetor(
    id: number,
    ativo: boolean,
): Promise<Setor> {
    const { data } = await api.patch<Setor>(`/setores/${id}/ativo`, { ativo });
    return data;
}

export async function excluirSetor(id: number): Promise<void> {
    await api.delete(`/setores/${id}`);
}
