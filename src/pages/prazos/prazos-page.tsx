import {
    Archive,
    CalendarCheck,
    HeartHandshake,
    SearchX,
    Undo2,
} from "lucide-react";
import { type MouseEvent, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { BuscaInput } from "@/components/busca-input";
import { ChipsFiltro } from "@/components/chips-filtro";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { SITUACAO_META, SituacaoPill } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useArquivarBolsa, useMudarStatusBolsa } from "@/hooks/mutations";
import { usePrazos } from "@/hooks/queries";
import {
    formatDataCurta,
    formatDataSemana,
    formatPrazoRelativo,
    plural,
} from "@/lib/format";
import { cn } from "@/lib/utils";
import { BolsaDetalheSheet } from "@/pages/bolsas/bolsa-detalhe-sheet";
import { BolsaFormDialog } from "@/pages/bolsas/bolsa-form-dialog";
import { chipDaUrl, chipNaUrl } from "@/pages/bolsas/filtro";
import type { Bolsa, SituacaoPrazo } from "@/types/api";
import {
    agruparPorPrazo,
    bolsasDosPrazos,
    CHIPS_PRAZO,
    type ChipPrazo,
    contarPrazos,
    filtrarPrazos,
    type GrupoPrazo,
} from "./agrupar";

/** Cor do texto relativo ("venceu há 4 dias") no cabeçalho do grupo. */
const TOM_RELATIVO: Record<SituacaoPrazo, string> = {
    VENCIDA: "text-danger-text",
    VENCE_EM_BREVE: "text-warning-text",
    NO_PRAZO: "text-success-text",
    SEM_MENSAGEM: "text-muted-foreground",
};

export function PrazosPage() {
    const [params, setParams] = useSearchParams();
    const [busca, setBusca] = useState("");
    const [editando, setEditando] = useState<Bolsa | null>(null);
    const { data, isPending, isError, error, refetch } = usePrazos();

    // Prazos só tem bolsas ativas: um ?status= da URL vira "Todas".
    const chipUrl = chipDaUrl(params);
    const chip: ChipPrazo =
        chipUrl === "DEVOLVIDA" || chipUrl === "DOADA" ? "TODAS" : chipUrl;
    const bolsaAberta = Number(params.get("bolsa")) || null;

    const todas = useMemo(() => bolsasDosPrazos(data), [data]);
    const contagem = useMemo(() => contarPrazos(todas, busca), [todas, busca]);
    const grupos = useMemo(
        () => agruparPorPrazo(filtrarPrazos(todas, chip, busca)),
        [todas, chip, busca],
    );
    const visiveis = grupos.reduce((n, g) => n + g.bolsas.length, 0);

    const atualizar = (fn: (p: URLSearchParams) => void, replace = true) => {
        const next = new URLSearchParams(params);
        fn(next);
        setParams(next, { replace });
    };
    const abrirBolsa = (id: number) =>
        atualizar((p) => p.set("bolsa", String(id)), false);
    const limparFiltros = () => {
        setBusca("");
        atualizar((p) => p.delete("situacao"));
    };

    return (
        <>
            <PageHeader
                title="Prazos"
                description="Bolsas em andamento agrupadas pela data de vencimento. As vencidas ficam no topo."
            />

            <div className="space-y-4">
                <BuscaInput
                    value={busca}
                    onChange={setBusca}
                    placeholder="Fornecedora, código ou peça…"
                    label="Buscar nos prazos"
                />
                <ChipsFiltro
                    chips={CHIPS_PRAZO}
                    ativo={chip}
                    contagem={contagem}
                    carregando={isPending}
                    dot={(c) => (c === "TODAS" ? null : SITUACAO_META[c].dot)}
                    onChange={(c) =>
                        setParams(chipNaUrl(params, c), { replace: true })
                    }
                />

                {isError ? (
                    <ErrorState error={error} onRetry={() => refetch()} />
                ) : isPending ? (
                    <PrazosSkeleton />
                ) : todas.length === 0 ? (
                    <EmptyState
                        icon={CalendarCheck}
                        title="Nenhuma bolsa em andamento"
                        description="Quando uma fornecedora deixar peças, a bolsa aparece aqui com o prazo de devolução."
                    />
                ) : visiveis === 0 ? (
                    <EmptyState
                        icon={SearchX}
                        title="Nada com esses filtros"
                        description="Tente outra busca ou limpe os filtros para ver todos os prazos."
                        action={
                            <Button variant="outline" onClick={limparFiltros}>
                                Limpar filtros
                            </Button>
                        }
                    />
                ) : (
                    <>
                        <p
                            className="text-muted-foreground text-sm"
                            aria-live="polite"
                        >
                            {plural(visiveis, "bolsa", "bolsas")} em{" "}
                            {plural(grupos.length, "data", "datas")}
                        </p>
                        <div className="space-y-6">
                            {grupos.map((grupo, i) => (
                                <GrupoDePrazo
                                    key={grupo.prazo ?? "sem-mensagem"}
                                    grupo={grupo}
                                    primeiro={i === 0}
                                    onOpen={abrirBolsa}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            <BolsaDetalheSheet
                bolsaId={bolsaAberta}
                onClose={() => atualizar((p) => p.delete("bolsa"))}
                onEdit={(b) => setEditando(b)}
            />
            <BolsaFormDialog
                open={editando !== null}
                bolsa={editando}
                onOpenChange={(open) => {
                    if (!open) setEditando(null);
                }}
            />
        </>
    );
}

function GrupoDePrazo({
    grupo,
    onOpen,
    primeiro,
}: {
    grupo: GrupoPrazo;
    onOpen: (id: number) => void;
    /** Só o primeiro grupo mostra os títulos das colunas. */
    primeiro: boolean;
}) {
    const titulo = grupo.prazo ? formatDataSemana(grupo.prazo) : "Sem mensagem";
    const relativo = grupo.prazo
        ? formatPrazoRelativo(grupo.diasParaPrazo)
        : "prazo ainda não começou";
    const id = `grupo-${grupo.prazo ?? "sem-mensagem"}`;

    return (
        <section aria-labelledby={id}>
            {/* Sticky dentro da própria seção: some quando o grupo acaba. */}
            <header className="bg-background/95 sticky top-14 z-10 -mx-1 flex items-start gap-3 px-1 py-2.5 backdrop-blur lg:top-0">
                <span
                    aria-hidden
                    className={cn(
                        "mt-[7px] size-2.5 shrink-0 rounded-full",
                        SITUACAO_META[grupo.situacao].dot,
                    )}
                />
                <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
                    <h2
                        id={id}
                        className="text-base font-semibold first-letter:uppercase"
                    >
                        {titulo}
                    </h2>
                    <span
                        className={cn(
                            "text-sm font-medium",
                            TOM_RELATIVO[grupo.situacao],
                        )}
                    >
                        {relativo}
                    </span>
                </div>
                <span className="flex shrink-0 items-center gap-2 pt-0.5">
                    <SituacaoPill
                        situacao={grupo.situacao}
                        size="sm"
                        className="hidden sm:inline-flex"
                    />
                    <span className="text-muted-foreground text-sm tabular-nums">
                        {plural(grupo.bolsas.length, "bolsa", "bolsas")}
                    </span>
                </span>
            </header>
            <TabelaGrupo
                bolsas={grupo.bolsas}
                onOpen={onOpen}
                cabecalho={primeiro}
            />
            <CartoesGrupo bolsas={grupo.bolsas} onOpen={onOpen} />
        </section>
    );
}

function Mensagem({ bolsa }: { bolsa: Bolsa }) {
    return bolsa.dataMensagem ? (
        <span className="tabular-nums">
            enviada {formatDataCurta(bolsa.dataMensagem)}
        </span>
    ) : (
        <span className="text-muted-foreground">não enviada</span>
    );
}

function TabelaGrupo({
    bolsas,
    onOpen,
    cabecalho,
}: {
    bolsas: Bolsa[];
    onOpen: (id: number) => void;
    cabecalho: boolean;
}) {
    // Sem cabeçalho visível, os títulos ficam só para leitor de tela; as
    // larguras (table-fixed) continuam vindo desta linha.
    const th = cabecalho ? "py-2.5" : "py-0";
    const rotulo = (texto: string) =>
        cabecalho ? texto : <span className="sr-only">{texto}</span>;
    return (
        <div className="bg-card hidden overflow-hidden rounded-xl border shadow-xs md:block">
            <table className="w-full table-fixed text-sm">
                <thead className="bg-muted/60 text-muted-foreground text-left text-xs font-medium">
                    <tr>
                        <th scope="col" className={`px-5 ${th} font-medium`}>
                            {rotulo("Fornecedora")}
                        </th>
                        <th
                            scope="col"
                            className={`w-36 px-3 ${th} font-medium`}
                        >
                            {rotulo("Setor")}
                        </th>
                        <th
                            scope="col"
                            className={`w-24 pr-6 pl-3 ${th} text-right font-medium`}
                        >
                            {rotulo("Peças")}
                        </th>
                        <th
                            scope="col"
                            className={`hidden w-36 px-3 ${th} font-medium lg:table-cell`}
                        >
                            {rotulo("Mensagem")}
                        </th>
                        <th
                            scope="col"
                            className={`w-[17rem] px-3 ${th} text-right font-medium`}
                        >
                            {rotulo("Ações")}
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {bolsas.map((bolsa) => (
                        <tr
                            key={bolsa.id}
                            onClick={() => onOpen(bolsa.id)}
                            className="hover:bg-accent/60 cursor-pointer transition-colors"
                        >
                            <td className="px-5 py-2.5">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpen(bolsa.id);
                                    }}
                                    className="block max-w-full truncate text-left text-[15px] font-semibold hover:underline"
                                >
                                    {bolsa.fornecedora.nome}
                                </button>
                                <p className="text-muted-foreground font-mono text-xs">
                                    {bolsa.fornecedora.codigo}
                                </p>
                            </td>
                            <td className="truncate px-3 py-2.5">
                                {bolsa.setor.nome}
                            </td>
                            <td className="py-2.5 pr-6 pl-3 text-right font-semibold tabular-nums">
                                {bolsa.totalPecas}
                            </td>
                            <td className="hidden px-3 py-2.5 lg:table-cell">
                                <Mensagem bolsa={bolsa} />
                            </td>
                            <td className="px-3 py-2">
                                <AcoesPrazo
                                    bolsa={bolsa}
                                    className="justify-end"
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function CartoesGrupo({
    bolsas,
    onOpen,
}: {
    bolsas: Bolsa[];
    onOpen: (id: number) => void;
}) {
    return (
        <ul className="bg-card divide-y overflow-hidden rounded-xl border shadow-xs md:hidden">
            {bolsas.map((bolsa) => (
                <li key={bolsa.id} className="px-3.5 pt-3 pb-1.5">
                    <button
                        type="button"
                        onClick={() => onOpen(bolsa.id)}
                        className="block w-full min-w-0 text-left"
                    >
                        <span className="block truncate text-[15px] font-semibold">
                            {bolsa.fornecedora.nome}
                        </span>
                        <span className="text-muted-foreground block truncate text-xs">
                            <span className="font-mono">
                                {bolsa.fornecedora.codigo}
                            </span>{" "}
                            · {bolsa.setor.nome} ·{" "}
                            {plural(bolsa.totalPecas, "peça", "peças")} ·{" "}
                            <Mensagem bolsa={bolsa} />
                        </span>
                    </button>
                    <AcoesPrazo bolsa={bolsa} className="mt-1 -ml-2" />
                </li>
            ))}
        </ul>
    );
}

type AcaoPrazo = "DEVOLVIDA" | "DOADA" | "ARQUIVAR";

const CONFIRMACAO: Record<
    AcaoPrazo,
    {
        titulo: string;
        texto: (nome: string) => string;
        botao: string;
        pendente: string;
    }
> = {
    DEVOLVIDA: {
        titulo: "Marcar como devolvida?",
        texto: (nome) =>
            `A bolsa de ${nome} sai da lista de prazos como devolvida.`,
        botao: "Marcar devolvida",
        pendente: "Salvando…",
    },
    DOADA: {
        titulo: "Marcar como doada?",
        texto: (nome) =>
            `A bolsa de ${nome} sai da lista de prazos como doada.`,
        botao: "Marcar doada",
        pendente: "Salvando…",
    },
    ARQUIVAR: {
        titulo: "Arquivar esta bolsa?",
        texto: (nome) =>
            `A bolsa de ${nome} vai para o histórico da fornecedora. Dá para desarquivar depois.`,
        botao: "Arquivar",
        pendente: "Arquivando…",
    },
};

function AcoesPrazo({
    bolsa,
    className,
}: {
    bolsa: Bolsa;
    className?: string;
}) {
    const status = useMudarStatusBolsa();
    const arquivar = useArquivarBolsa();
    const [acao, setAcao] = useState<AcaoPrazo | null>(null);
    const ocupado = status.isPending || arquivar.isPending;
    const nome = bolsa.fornecedora.nome;
    // O clique na ação não pode abrir o detalhe da linha.
    const pedir = (a: AcaoPrazo) => (e: MouseEvent) => {
        e.stopPropagation();
        setAcao(a);
    };
    const fechar = { onSuccess: () => setAcao(null) };
    const confirmar = () => {
        if (acao === "ARQUIVAR")
            arquivar.mutate({ id: bolsa.id, arquivar: true }, fechar);
        else if (acao) status.mutate({ id: bolsa.id, status: acao }, fechar);
    };
    const c = acao ? CONFIRMACAO[acao] : null;

    return (
        <div
            className={cn(
                "flex items-center gap-0.5 transition-opacity",
                ocupado && "opacity-60",
                className,
            )}
        >
            <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                disabled={ocupado}
                onClick={pedir("DEVOLVIDA")}
                aria-label={`Marcar bolsa de ${nome} como devolvida`}
                title="Marcar como devolvida"
            >
                <Undo2 className="text-info-text" /> Devolvida
            </Button>
            <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                disabled={ocupado}
                onClick={pedir("DOADA")}
                aria-label={`Marcar bolsa de ${nome} como doada`}
                title="Marcar como doada"
            >
                <HeartHandshake className="text-violet-text" /> Doada
            </Button>
            <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                disabled={ocupado}
                onClick={pedir("ARQUIVAR")}
                aria-label={`Arquivar bolsa de ${nome}`}
                title="Arquivar"
            >
                <Archive /> Arquivar
            </Button>
            {/* Eventos do diálogo (portal) sobem pela árvore React: não deixa abrir o detalhe. */}
            {/* biome-ignore lint/a11y/noStaticElementInteractions: só barra a propagação */}
            {/* biome-ignore lint/a11y/useKeyWithClickEvents: só barra a propagação */}
            <div className="contents" onClick={(e) => e.stopPropagation()}>
                <ConfirmDialog
                    open={c !== null}
                    onOpenChange={(open) => !open && setAcao(null)}
                    title={c?.titulo ?? ""}
                    description={c?.texto(nome) ?? ""}
                    confirmLabel={c?.botao ?? ""}
                    pendingLabel={c?.pendente}
                    pending={ocupado}
                    onConfirm={confirmar}
                />
            </div>
        </div>
    );
}

function PrazosSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true">
            <span className="sr-only">Carregando prazos…</span>
            {[0, 1].map((g) => (
                <div key={g} className="space-y-2">
                    <Skeleton className="h-6 w-56" />
                    <div className="bg-card divide-y rounded-xl border">
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className="flex items-center gap-4 px-5 py-3.5"
                            >
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                                <Skeleton className="hidden h-4 w-24 md:block" />
                                <Skeleton className="h-8 w-44" />
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
