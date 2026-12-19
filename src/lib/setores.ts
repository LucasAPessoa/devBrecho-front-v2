import type { SetorComContagem } from "@/types/api";

/**
 * Setores que aparecem no formulário de bolsa: só os ativos, mais o setor
 * atual da bolsa se ele foi desativado (senão o campo ficaria vazio e a
 * bolsa não poderia ser salva sem mudar de lugar).
 */
export function setoresParaEscolha(
    setores: SetorComContagem[],
    setorAtualId?: number,
): SetorComContagem[] {
    return setores.filter((s) => s.ativo || s.id === setorAtualId);
}

export function nomeComSituacao(setor: SetorComContagem): string {
    return setor.ativo ? setor.nome : `${setor.nome} (desativado)`;
}
