import { describe, expect, it } from "vitest";

import { bolsas } from "@/test/fixtures";
import type { Bolsa } from "@/types/api";
import {
    agruparPorPrazo,
    bolsasDosPrazos,
    contarPrazos,
    filtrarPrazos,
} from "./agrupar";

const ativas = bolsas.filter((b) => b.status === "ATIVA");
const base = ativas[0] as Bolsa;

function comPrazo(
    id: number,
    nome: string,
    prazo: string | null,
    situacaoPrazo: Bolsa["situacaoPrazo"],
): Bolsa {
    return {
        ...base,
        id,
        fornecedora: { ...base.fornecedora, id, nome, codigo: `F${id}` },
        prazo,
        diasParaPrazo: prazo === null ? null : 0,
        situacaoPrazo,
    };
}

describe("agruparPorPrazo", () => {
    it("ordena as datas da mais antiga para a mais nova e põe 'sem mensagem' no fim", () => {
        const lista = [
            comPrazo(1, "Ana", null, "SEM_MENSAGEM"),
            comPrazo(2, "Bia", "2026-12-30", "NO_PRAZO"),
            comPrazo(3, "Cris", "2026-12-10", "VENCIDA"),
            comPrazo(4, "Duda", "2026-12-20", "VENCE_EM_BREVE"),
        ];
        const grupos = agruparPorPrazo(lista);
        expect(grupos.map((g) => g.prazo)).toEqual([
            "2026-12-10",
            "2026-12-20",
            "2026-12-30",
            null,
        ]);
        expect(grupos[0]?.situacao).toBe("VENCIDA");
        expect(grupos.at(-1)?.situacao).toBe("SEM_MENSAGEM");
    });

    it("junta bolsas da mesma data num grupo, em ordem alfabética", () => {
        const grupos = agruparPorPrazo([
            comPrazo(1, "Zélia", "2026-12-14", "VENCIDA"),
            comPrazo(2, "Álvares", "2026-12-14", "VENCIDA"),
            comPrazo(3, "Maria", "2026-12-14", "VENCIDA"),
        ]);
        expect(grupos).toHaveLength(1);
        expect(grupos[0]?.bolsas.map((b) => b.fornecedora.nome)).toEqual([
            "Álvares",
            "Maria",
            "Zélia",
        ]);
    });

    it("usa as listas de GET /api/prazos", () => {
        const juntas = bolsasDosPrazos({
            vencidas: [ativas[0] as Bolsa],
            venceEmBreve: [ativas[1] as Bolsa],
            noPrazo: [ativas[2] as Bolsa],
            semMensagem: [ativas[3] as Bolsa],
        });
        expect(agruparPorPrazo(juntas).map((g) => g.prazo)).toEqual([
            "2026-12-14",
            "2026-12-21",
            "2026-12-30",
            null,
        ]);
    });
});

describe("filtrarPrazos e contarPrazos", () => {
    it("filtra por chip de situação", () => {
        expect(filtrarPrazos(ativas, "VENCIDA", "").map((b) => b.id)).toEqual([
            1,
        ]);
        expect(
            filtrarPrazos(ativas, "SEM_MENSAGEM", "").map((b) => b.id),
        ).toEqual([4]);
        expect(filtrarPrazos(ativas, "TODAS", "")).toHaveLength(4);
    });

    it("busca por nome sem acento, código ou peça", () => {
        expect(
            filtrarPrazos(ativas, "TODAS", "rosangela").map((b) => b.id),
        ).toEqual([4]);
        expect(filtrarPrazos(ativas, "TODAS", "f027").map((b) => b.id)).toEqual(
            [2],
        );
        expect(
            filtrarPrazos(ativas, "TODAS", "A-1002").map((b) => b.id),
        ).toEqual([1]);
        expect(filtrarPrazos(ativas, "VENCIDA", "joana")).toEqual([]);
    });

    it("a contagem dos chips respeita a busca", () => {
        expect(contarPrazos(ativas, "")).toEqual({
            TODAS: 4,
            VENCIDA: 1,
            VENCE_EM_BREVE: 1,
            NO_PRAZO: 1,
            SEM_MENSAGEM: 1,
        });
        expect(contarPrazos(ativas, "joana")).toMatchObject({
            TODAS: 1,
            VENCE_EM_BREVE: 1,
            VENCIDA: 0,
        });
    });
});
