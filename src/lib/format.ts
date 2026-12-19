import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale/pt-BR";

/**
 * Texto relativo do prazo a partir de `diasParaPrazo`, que vem pronto da API
 * (a regra dos 15 dias mora só no back-end).
 */
export function formatPrazoRelativo(diasParaPrazo: number | null): string {
    if (diasParaPrazo === null) return "sem mensagem enviada";
    if (diasParaPrazo === 0) return "vence hoje";
    if (diasParaPrazo === 1) return "vence amanhã";
    if (diasParaPrazo > 1) return `vence em ${diasParaPrazo} dias`;
    if (diasParaPrazo === -1) return "venceu ontem";
    return `venceu há ${Math.abs(diasParaPrazo)} dias`;
}

/** "2026-12-18" → "18/12/2026". Aceita também timestamps ISO. */
export function formatData(value: string | null | undefined): string {
    if (!value) return "—";
    return format(parseISO(value), "dd/MM/yyyy");
}

/** "2026-12-18" → "18 dez". */
export function formatDataCurta(value: string | null | undefined): string {
    if (!value) return "—";
    return format(parseISO(value), "d MMM", { locale: ptBR });
}

/** Data de hoje no fuso do navegador, no formato do contrato. */
export function hojeISO(): string {
    return format(new Date(), "yyyy-MM-dd");
}

export function plural(
    n: number,
    singular: string,
    pluralForm: string,
): string {
    return `${n} ${n === 1 ? singular : pluralForm}`;
}

/**
 * "2026-12-14" → "segunda, 14 de dez". O ano só aparece quando não é o do ano
 * de referência (padrão: ano atual).
 */
export function formatDataSemana(
    value: string,
    anoReferencia = new Date().getFullYear(),
): string {
    const data = parseISO(value);
    const padrao =
        data.getFullYear() === anoReferencia
            ? "EEE, d 'de' MMM"
            : "EEE, d 'de' MMM 'de' yyyy";
    return format(data, padrao, { locale: ptBR });
}
