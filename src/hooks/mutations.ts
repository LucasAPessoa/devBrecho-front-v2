import {
    type QueryClient,
    useMutation,
    useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";

import { getErrorMessage } from "@/lib/api";
import {
    arquivarBolsa,
    atualizarBolsa,
    criarBolsa,
    desarquivarBolsa,
    excluirBolsa,
    mudarStatusBolsa,
} from "@/services/bolsas";
import {
    atualizarFornecedora,
    criarFornecedora,
    excluirFornecedora,
} from "@/services/fornecedoras";
import {
    alterarAtivoSetor,
    atualizarSetor,
    criarSetor,
    excluirSetor,
} from "@/services/setores";
import type {
    BolsaInput,
    BolsaStatus,
    BolsaUpdateInput,
    FornecedoraInput,
    SetorInput,
} from "@/types/api";

/**
 * Qualquer mudança em bolsa, fornecedora ou setor mexe em contagens de
 * várias telas (início, prazos, listas). Invalidamos tudo, menos a sessão.
 */
export function invalidarDados(
    queryClient: QueryClient,
    excluido?: readonly [string, number],
) {
    return queryClient.invalidateQueries({
        predicate: ({ queryKey }) =>
            queryKey[0] !== "me" &&
            // O item que acabou de ser excluído daria 404 se recarregasse.
            !(
                excluido &&
                queryKey[0] === excluido[0] &&
                queryKey[1] === excluido[1]
            ),
    });
}

function onError(error: unknown) {
    toast.error(getErrorMessage(error));
}

const STATUS_TOAST: Record<BolsaStatus, string> = {
    ATIVA: "Bolsa reativada.",
    DEVOLVIDA: "Bolsa marcada como devolvida.",
    DOADA: "Bolsa marcada como doada.",
};

export function useCriarBolsa() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (input: BolsaInput) => criarBolsa(input),
        onSuccess: async () => {
            await invalidarDados(qc);
            toast.success("Bolsa cadastrada.");
        },
        onError,
    });
}

export function useAtualizarBolsa() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, input }: { id: number; input: BolsaUpdateInput }) =>
            atualizarBolsa(id, input),
        onSuccess: async () => {
            await invalidarDados(qc);
            toast.success("Bolsa atualizada.");
        },
        onError,
    });
}

export function useMudarStatusBolsa() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, status }: { id: number; status: BolsaStatus }) =>
            mudarStatusBolsa(id, status),
        onSuccess: async (_bolsa, { status }) => {
            await invalidarDados(qc);
            toast.success(STATUS_TOAST[status]);
        },
        onError,
    });
}

export function useArquivarBolsa() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, arquivar }: { id: number; arquivar: boolean }) =>
            arquivar ? arquivarBolsa(id) : desarquivarBolsa(id),
        onSuccess: async (_bolsa, { arquivar }) => {
            await invalidarDados(qc);
            toast.success(
                arquivar ? "Bolsa arquivada." : "Bolsa desarquivada.",
            );
        },
        onError,
    });
}

export function useExcluirBolsa() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => excluirBolsa(id),
        onSuccess: async (_r, id) => {
            await invalidarDados(qc, ["bolsa", id]);
            toast.success("Bolsa excluída.");
        },
        onError,
    });
}

export function useSalvarFornecedora() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({
            id,
            input,
        }: {
            id?: number;
            input: FornecedoraInput;
        }) => (id ? atualizarFornecedora(id, input) : criarFornecedora(input)),
        onSuccess: async (_f, { id }) => {
            await invalidarDados(qc);
            toast.success(
                id ? "Fornecedora atualizada." : "Fornecedora cadastrada.",
            );
        },
        onError,
    });
}

export function useExcluirFornecedora() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => excluirFornecedora(id),
        onSuccess: async (_r, id) => {
            await invalidarDados(qc, ["fornecedora", id]);
            toast.success("Fornecedora excluída.");
        },
        onError,
    });
}

export function useSalvarSetor() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, input }: { id?: number; input: SetorInput }) =>
            id ? atualizarSetor(id, input) : criarSetor(input),
        onSuccess: async (_s, { id }) => {
            await invalidarDados(qc);
            toast.success(id ? "Setor renomeado." : "Setor criado.");
        },
        onError,
    });
}

export function useAlterarAtivoSetor() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, ativo }: { id: number; ativo: boolean }) =>
            alterarAtivoSetor(id, ativo),
        onSuccess: async (_s, { ativo }) => {
            await invalidarDados(qc);
            toast.success(ativo ? "Setor reativado." : "Setor desativado.");
        },
        onError,
    });
}

export function useExcluirSetor() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => excluirSetor(id),
        onSuccess: async () => {
            await invalidarDados(qc);
            toast.success("Setor excluído.");
        },
        onError,
    });
}
