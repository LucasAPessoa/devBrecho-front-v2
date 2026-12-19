import type { Bolsa, SetorComContagem } from "@/types/api";

export const setores: SetorComContagem[] = [
    { id: 1, nome: "Arara A", ativo: true, bolsasAtivas: 2 },
    { id: 2, nome: "Prateleira 2", ativo: true, bolsasAtivas: 2 },
];

function bolsa(parcial: Partial<Bolsa> & Pick<Bolsa, "id">): Bolsa {
    return {
        fornecedora: {
            id: parcial.id,
            codigo: `F${parcial.id}`,
            nome: "Fornecedora",
            telefone: null,
        },
        setor: { id: 1, nome: "Arara A" },
        dataEntrada: "2026-12-01",
        dataMensagem: null,
        prazo: null,
        diasParaPrazo: null,
        situacaoPrazo: "SEM_MENSAGEM",
        quantidadeSemCadastro: 0,
        pecas: [],
        totalPecas: 0,
        observacoes: null,
        status: "ATIVA",
        arquivadaEm: null,
        createdAt: "2026-12-01T12:00:00.000Z",
        updatedAt: "2026-12-01T12:00:00.000Z",
        ...parcial,
    };
}

export const bolsas: Bolsa[] = [
    bolsa({
        id: 1,
        fornecedora: {
            id: 1,
            codigo: "F012",
            nome: "Maria Aparecida Souza",
            telefone: "(11) 98877-1122",
        },
        dataMensagem: "2026-11-29",
        prazo: "2026-12-14",
        diasParaPrazo: -4,
        situacaoPrazo: "VENCIDA",
        pecas: ["A-1001", "A-1002"],
        quantidadeSemCadastro: 1,
        totalPecas: 3,
    }),
    bolsa({
        id: 2,
        fornecedora: {
            id: 2,
            codigo: "F027",
            nome: "Joana Ribeiro",
            telefone: null,
        },
        setor: { id: 2, nome: "Prateleira 2" },
        dataMensagem: "2026-12-06",
        prazo: "2026-12-21",
        diasParaPrazo: 3,
        situacaoPrazo: "VENCE_EM_BREVE",
        pecas: ["B-2001"],
        totalPecas: 1,
    }),
    bolsa({
        id: 3,
        fornecedora: {
            id: 3,
            codigo: "F033",
            nome: "Luciana Ferraz",
            telefone: null,
        },
        dataMensagem: "2026-12-15",
        prazo: "2026-12-30",
        diasParaPrazo: 12,
        situacaoPrazo: "NO_PRAZO",
        totalPecas: 5,
        quantidadeSemCadastro: 5,
    }),
    bolsa({
        id: 4,
        fornecedora: {
            id: 4,
            codigo: "F041",
            nome: "Rosângela Lima",
            telefone: null,
        },
        setor: { id: 2, nome: "Prateleira 2" },
        situacaoPrazo: "SEM_MENSAGEM",
    }),
    bolsa({
        id: 5,
        fornecedora: {
            id: 5,
            codigo: "F050",
            nome: "Tereza Nunes",
            telefone: null,
        },
        status: "DEVOLVIDA",
        dataMensagem: "2026-11-01",
        prazo: "2026-11-16",
        diasParaPrazo: -32,
        situacaoPrazo: "VENCIDA",
    }),
];
