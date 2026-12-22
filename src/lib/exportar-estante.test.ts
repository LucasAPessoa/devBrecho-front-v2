import { describe, expect, it } from "vitest";

import {
    bolsasNaEstante,
    nomeArquivoEstante,
    planilhaEstante,
} from "@/lib/exportar-estante";
import { bolsas } from "@/test/fixtures";
import type { Bolsa } from "@/types/api";

const base = bolsas[0] as Bolsa;

function com(parcial: Partial<Bolsa> & Pick<Bolsa, "id">): Bolsa {
    return { ...base, ...parcial };
}

describe("bolsasNaEstante", () => {
    it("deixa só ATIVA e não arquivada", () => {
        const lista = [
            com({ id: 1 }),
            com({ id: 2, status: "DEVOLVIDA" }),
            com({ id: 3, status: "DOADA" }),
            com({ id: 4, arquivadaEm: "2026-12-20T10:00:00.000Z" }),
        ];
        expect(bolsasNaEstante(lista).map((b) => b.id)).toEqual([1]);
    });

    it("ordena por setor (CA2 antes de CA10) e depois por fornecedora", () => {
        const f = (nome: string) => ({ ...base.fornecedora, nome });
        const lista = [
            com({
                id: 1,
                setor: { id: 3, nome: "CA10" },
                fornecedora: f("Ana"),
            }),
            com({
                id: 2,
                setor: { id: 2, nome: "CA2" },
                fornecedora: f("Bia"),
            }),
            com({
                id: 3,
                setor: { id: 2, nome: "CA2" },
                fornecedora: f("Ana"),
            }),
        ];
        expect(bolsasNaEstante(lista).map((b) => b.id)).toEqual([3, 2, 1]);
    });

    it("não altera a lista recebida", () => {
        const lista = [com({ id: 2, status: "DOADA" }), com({ id: 1 })];
        bolsasNaEstante(lista);
        expect(lista.map((b) => b.id)).toEqual([2, 1]);
    });
});

it("nome do arquivo leva a data", () => {
    expect(nomeArquivoEstante("2026-12-22")).toBe("estante-2026-12-22.xlsx");
});

describe("planilhaEstante", () => {
    it("só nome e setor, pronta para imprimir em A4 retrato na largura da página", async () => {
        const { unzipSync, strFromU8 } = await import("fflate");
        const linha = com({ id: 1, pecas: ["A-1"], observacoes: "frágil" });
        const planilha = await planilhaEstante([linha]);
        const arquivos = unzipSync(
            new Uint8Array(await planilha.toArrayBuffer()),
        );
        const ler = (re: RegExp) =>
            Object.keys(arquivos)
                .filter((n) => re.test(n))
                .map((n) => strFromU8(arquivos[n] as Uint8Array))
                .join("");
        const xml = ler(/xl\/worksheets\/sheet1\.xml$/);
        const textos = xml + ler(/sharedStrings\.xml$/);

        // Ordem do formato: sheetPr primeiro; margens e página depois dos dados.
        expect(xml).toMatch(
            /<worksheet[^>]*><sheetPr><pageSetUpPr fitToPage="1"\/><\/sheetPr>/,
        );
        expect(xml).toMatch(
            /<\/sheetData><pageMargins [^>]*\/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"\/>/,
        );
        expect(xml.match(/<pageSetup /g)).toHaveLength(1);
        expect(xml).toMatch(/state="frozen"/);
        // Duas colunas: Fornecedora e Setor.
        expect(xml.match(/<col /g)).toHaveLength(2);
        for (const t of ["Fornecedora", "Setor", linha.fornecedora.nome]) {
            expect(textos).toContain(t);
        }
        for (const t of ["A-1", "frágil", "Telefone", "Prazo"]) {
            expect(textos).not.toContain(t);
        }
    });
});
