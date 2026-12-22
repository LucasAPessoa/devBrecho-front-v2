import type { Bolsa } from "@/types/api";

/**
 * Exporta para Excel as bolsas que estão na estante: status ATIVA e não
 * arquivadas. A ordem segue a estante (setor, depois fornecedora) para a
 * lista servir de conferência física. Só nome e setor, pronta para imprimir
 * em A4 retrato com a tabela ocupando a largura da página.
 */

const compararTexto = new Intl.Collator("pt-BR", {
    numeric: true,
    sensitivity: "base",
}).compare;

export function bolsasNaEstante(bolsas: Bolsa[]): Bolsa[] {
    return bolsas
        .filter((b) => b.status === "ATIVA" && b.arquivadaEm === null)
        .sort(
            (a, b) =>
                compararTexto(a.setor.nome, b.setor.nome) ||
                compararTexto(a.fornecedora.nome, b.fornecedora.nome),
        );
}

export function nomeArquivoEstante(hoje: string): string {
    return `estante-${hoje}.xlsx`;
}

// Margens em polegadas. A soma das larguras passa um pouco da área útil do A4
// retrato (~7,5"), e o "ajustar à largura" reduz até encostar nas margens.
const MARGEM = 0.4;
const LARGURA_NOME = 90;
const LARGURA_SETOR = 16;

/**
 * Impressão: A4 retrato (paperSize 9), margens estreitas e "ajustar todas as
 * colunas em uma página" (fitToWidth=1, fitToHeight=0: quantas páginas
 * precisar de altura). A lib não tem essas opções (o tipo de `orientation`
 * só aceita "landscape"), então entram direto no XML da planilha, na ordem
 * que o formato exige: sheetPr no começo; pageMargins e pageSetup depois de
 * sheetData.
 */
const impressao = {
    files: {
        transform: {
            "xl/worksheets/sheet{id}.xml": {
                transform: (xml: string) =>
                    xml
                        .replace(
                            /(<worksheet\b[^>]*>)/,
                            '$1<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>',
                        )
                        .replace(
                            "</sheetData>",
                            `</sheetData><pageMargins left="${MARGEM}" right="${MARGEM}" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>` +
                                '<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/>',
                        ),
            },
        },
    },
};

/** Monta a planilha; quem chama decide se baixa (`toFile`) ou lê (`toArrayBuffer`). */
export async function planilhaEstante(linhas: Bolsa[]) {
    const { default: writeExcelFile } = await import(
        "write-excel-file/browser"
    );
    // Grade não sai na impressão: borda fina para seguir a linha até o setor.
    const borda = {
        borderStyle: "thin" as const,
        borderColor: "#9CA3AF",
    };
    const negrito = (value: string) => ({
        value,
        fontWeight: "bold" as const,
        backgroundColor: "#E5E7EB",
        ...borda,
    });

    return writeExcelFile(
        linhas,
        {
            sheet: "Estante",
            stickyRowsCount: 1,
            columns: [
                {
                    header: negrito("Fornecedora"),
                    width: LARGURA_NOME,
                    cell: (b: Bolsa) => ({
                        value: b.fornecedora.nome,
                        ...borda,
                    }),
                },
                {
                    header: negrito("Setor"),
                    width: LARGURA_SETOR,
                    cell: (b: Bolsa) => ({ value: b.setor.nome, ...borda }),
                },
            ],
        },
        { fontSize: 12, features: [impressao] },
    );
}

export async function exportarEstante(
    bolsas: Bolsa[],
    hoje: string,
): Promise<number> {
    const linhas = bolsasNaEstante(bolsas);
    const planilha = await planilhaEstante(linhas);
    await planilha.toFile(nomeArquivoEstante(hoje));
    return linhas.length;
}
