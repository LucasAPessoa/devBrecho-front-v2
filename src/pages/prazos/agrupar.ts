import { bolsaCasaChip, CHIPS, type Chip } from "@/pages/bolsas/filtro";
import type { Bolsa, Prazos, SituacaoPrazo } from "@/types/api";

/** Chips da tela de Prazos: só as situações (todas as bolsas são ativas). */
export type ChipPrazo = Extract<Chip, "TODAS" | SituacaoPrazo>;

export const CHIPS_PRAZO = CHIPS.filter(
    (c): c is { chip: ChipPrazo; label: string } =>
        c.chip !== "DEVOLVIDA" && c.chip !== "DOADA",
);

export interface GrupoPrazo {
    /** Data do prazo (yyyy-MM-dd) ou null para "Sem mensagem". */
    prazo: string | null;
    diasParaPrazo: number | null;
    situacao: SituacaoPrazo;
    bolsas: Bolsa[];
}

/** Junta as quatro listas de GET /api/prazos numa só. */
export function bolsasDosPrazos(prazos: Prazos | undefined): Bolsa[] {
    if (!prazos) return [];
    return [
        ...prazos.vencidas,
        ...prazos.venceEmBreve,
        ...prazos.noPrazo,
        ...prazos.semMensagem,
    ];
}

function normalizar(texto: string): string {
    return texto
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .toLowerCase();
}

/** Busca por nome ou código da fornecedora, ou código de peça. */
export function bolsaCasaBusca(bolsa: Bolsa, busca: string): boolean {
    const termo = normalizar(busca.trim());
    if (!termo) return true;
    const alvo = normalizar(
        [bolsa.fornecedora.nome, bolsa.fornecedora.codigo, ...bolsa.pecas].join(
            " ",
        ),
    );
    return alvo.includes(termo);
}

export function filtrarPrazos(
    bolsas: Bolsa[],
    chip: ChipPrazo,
    busca: string,
): Bolsa[] {
    return bolsas.filter(
        (b) => bolsaCasaChip(b, chip) && bolsaCasaBusca(b, busca),
    );
}

/** Contagem por chip, já respeitando a busca. */
export function contarPrazos(
    bolsas: Bolsa[],
    busca: string,
): Record<ChipPrazo, number> {
    const contagem = Object.fromEntries(
        CHIPS_PRAZO.map(({ chip }) => [chip, 0]),
    ) as Record<ChipPrazo, number>;
    for (const bolsa of bolsas) {
        if (!bolsaCasaBusca(bolsa, busca)) continue;
        for (const { chip } of CHIPS_PRAZO) {
            if (bolsaCasaChip(bolsa, chip)) contagem[chip] += 1;
        }
    }
    return contagem;
}

/**
 * Um grupo por data de prazo, da mais antiga para a mais nova (vencidas no
 * topo). Bolsas sem mensagem (prazo nulo) vão num grupo final. Dentro do
 * grupo, ordem alfabética da fornecedora.
 */
export function agruparPorPrazo(bolsas: Bolsa[]): GrupoPrazo[] {
    const porData = new Map<string | null, Bolsa[]>();
    for (const bolsa of bolsas) {
        const lista = porData.get(bolsa.prazo);
        if (lista) lista.push(bolsa);
        else porData.set(bolsa.prazo, [bolsa]);
    }
    return [...porData.entries()]
        .sort(([a], [b]) => {
            if (a === b) return 0;
            if (a === null) return 1;
            if (b === null) return -1;
            return a < b ? -1 : 1;
        })
        .map(([prazo, lista]) => {
            const ordenadas = [...lista].sort((x, y) =>
                x.fornecedora.nome.localeCompare(y.fornecedora.nome, "pt-BR"),
            );
            const primeira = ordenadas[0] as Bolsa;
            return {
                prazo,
                diasParaPrazo: primeira.diasParaPrazo,
                situacao: primeira.situacaoPrazo,
                bolsas: ordenadas,
            };
        });
}
