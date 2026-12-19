import type { Bolsa, SituacaoPrazo } from "@/types/api";

export type Chip = "TODAS" | SituacaoPrazo | "DEVOLVIDA" | "DOADA";

export const CHIPS: { chip: Chip; label: string }[] = [
    { chip: "TODAS", label: "Todas" },
    { chip: "VENCIDA", label: "Vencidas" },
    { chip: "VENCE_EM_BREVE", label: "Vencem em breve" },
    { chip: "NO_PRAZO", label: "No prazo" },
    { chip: "SEM_MENSAGEM", label: "Sem mensagem" },
    { chip: "DEVOLVIDA", label: "Devolvidas" },
    { chip: "DOADA", label: "Doadas" },
];

const SITUACOES: readonly string[] = [
    "VENCIDA",
    "VENCE_EM_BREVE",
    "NO_PRAZO",
    "SEM_MENSAGEM",
];

/** Lê o chip ativo da URL (?status=DOADA ou ?situacao=VENCIDA). */
export function chipDaUrl(params: URLSearchParams): Chip {
    const status = params.get("status");
    if (status === "DEVOLVIDA" || status === "DOADA") return status;
    const situacao = params.get("situacao");
    if (situacao && SITUACOES.includes(situacao))
        return situacao as SituacaoPrazo;
    return "TODAS";
}

/** Escreve o chip na URL, sem mexer nos outros filtros. */
export function chipNaUrl(
    params: URLSearchParams,
    chip: Chip,
): URLSearchParams {
    const next = new URLSearchParams(params);
    next.delete("status");
    next.delete("situacao");
    if (chip === "DEVOLVIDA" || chip === "DOADA") next.set("status", chip);
    else if (chip !== "TODAS") next.set("situacao", chip);
    return next;
}

/**
 * Situação do prazo só faz sentido para bolsa ATIVA (mesma regra de
 * /api/prazos): uma bolsa devolvida não aparece em "Vencidas".
 */
export function bolsaCasaChip(bolsa: Bolsa, chip: Chip): boolean {
    if (chip === "TODAS") return true;
    if (chip === "DEVOLVIDA" || chip === "DOADA") return bolsa.status === chip;
    return bolsa.status === "ATIVA" && bolsa.situacaoPrazo === chip;
}

export function filtrarPorChip(bolsas: Bolsa[], chip: Chip): Bolsa[] {
    return bolsas.filter((b) => bolsaCasaChip(b, chip));
}

export function contarChips(bolsas: Bolsa[]): Record<Chip, number> {
    const contagem = Object.fromEntries(
        CHIPS.map(({ chip }) => [chip, 0]),
    ) as Record<Chip, number>;
    for (const bolsa of bolsas) {
        for (const { chip } of CHIPS) {
            if (bolsaCasaChip(bolsa, chip)) contagem[chip] += 1;
        }
    }
    return contagem;
}
