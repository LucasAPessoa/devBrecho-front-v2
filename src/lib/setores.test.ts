import { describe, expect, it } from "vitest";

import { nomeComSituacao, setoresParaEscolha } from "@/lib/setores";
import type { SetorComContagem } from "@/types/api";

const setores: SetorComContagem[] = [
    { id: 1, nome: "Arara A", ativo: true, bolsasAtivas: 0 },
    { id: 2, nome: "Depósito velho", ativo: false, bolsasAtivas: 3 },
    { id: 3, nome: "Vitrine", ativo: true, bolsasAtivas: 1 },
];

describe("setoresParaEscolha", () => {
    it("bolsa nova: só setores ativos", () => {
        expect(setoresParaEscolha(setores).map((s) => s.id)).toEqual([1, 3]);
    });

    it("bolsa num setor desativado: mantém o setor atual na lista", () => {
        expect(setoresParaEscolha(setores, 2).map((s) => s.id)).toEqual([
            1, 2, 3,
        ]);
    });

    it("bolsa num setor ativo: desativados continuam fora", () => {
        expect(setoresParaEscolha(setores, 1).map((s) => s.id)).toEqual([1, 3]);
    });
});

describe("nomeComSituacao", () => {
    it("marca o desativado", () => {
        expect(nomeComSituacao(setores[1] as SetorComContagem)).toBe(
            "Depósito velho (desativado)",
        );
        expect(nomeComSituacao(setores[0] as SetorComContagem)).toBe("Arara A");
    });
});
