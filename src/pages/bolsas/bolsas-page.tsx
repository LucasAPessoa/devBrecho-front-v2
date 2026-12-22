import {
    ChevronRight,
    Download,
    Loader2,
    Plus,
    SearchX,
    ShoppingBag,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

import { BuscaInput } from "@/components/busca-input";
import { ChipsFiltro } from "@/components/chips-filtro";
import { PageHeader } from "@/components/page-header";
import { PrazoInfo } from "@/components/prazo-info";
import { EmptyState, ErrorState } from "@/components/states";
import {
    BolsaPills,
    SITUACAO_META,
    STATUS_META,
} from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useBolsas, useSetores } from "@/hooks/queries";
import { useDebounced } from "@/hooks/use-debounced";
import { exportarEstante } from "@/lib/exportar-estante";
import { formatData, hojeISO } from "@/lib/format";
import { nomeComSituacao } from "@/lib/setores";
import { cn } from "@/lib/utils";
import { listarBolsas } from "@/services/bolsas";
import type { Bolsa } from "@/types/api";
import { BolsaDetalheSheet } from "./bolsa-detalhe-sheet";
import { BolsaFormDialog } from "./bolsa-form-dialog";
import {
    CHIPS,
    type Chip,
    chipDaUrl,
    chipNaUrl,
    contarChips,
    filtrarPorChip,
} from "./filtro";

function chipDot(chip: Chip): string | null {
    if (chip === "TODAS") return null;
    if (chip === "DEVOLVIDA" || chip === "DOADA") return STATUS_META[chip].dot;
    return SITUACAO_META[chip].dot;
}

export function BolsasPage() {
    const [params, setParams] = useSearchParams();
    const [busca, setBusca] = useState(params.get("q") ?? "");
    const buscaDebounced = useDebounced(busca.trim());

    const chip = chipDaUrl(params);
    const setorId = Number(params.get("setorId")) || undefined;
    const arquivadas = params.get("arquivadas") === "1";
    const bolsaAberta = Number(params.get("bolsa")) || null;
    const novaAberta = params.get("nova") === "1";
    const fornecedoraInicial = Number(params.get("fornecedoraId")) || undefined;

    const [editando, setEditando] = useState<Bolsa | null>(null);
    const [exportando, setExportando] = useState(false);

    // Busca no servidor, sem os filtros da tela: a exportação é sempre a
    // estante inteira (ativas e não arquivadas).
    const exportar = async () => {
        setExportando(true);
        try {
            const bolsas = await listarBolsas({
                status: "ATIVA",
                arquivadas: false,
            });
            const total = await exportarEstante(bolsas, hojeISO());
            toast.success(
                total === 1
                    ? "Planilha com 1 bolsa baixada."
                    : `Planilha com ${total} bolsas baixada.`,
            );
        } catch {
            toast.error("Não deu para exportar a estante. Tente de novo.");
        } finally {
            setExportando(false);
        }
    };

    const atualizar = (fn: (p: URLSearchParams) => void, replace = true) => {
        const next = new URLSearchParams(params);
        fn(next);
        setParams(next, { replace });
    };

    // Busca vai para a URL (com debounce) para o link ser compartilhável.
    useEffect(() => {
        setParams(
            (prev) => {
                const next = new URLSearchParams(prev);
                if (buscaDebounced) next.set("q", buscaDebounced);
                else next.delete("q");
                return next;
            },
            { replace: true },
        );
    }, [buscaDebounced, setParams]);

    const setores = useSetores();
    const query = useBolsas({
        busca: buscaDebounced || undefined,
        setorId,
        arquivadas,
    });
    const todas = query.data ?? [];
    const contagem = useMemo(() => contarChips(todas), [todas]);
    const visiveis = useMemo(() => filtrarPorChip(todas, chip), [todas, chip]);
    const temFiltro = !!buscaDebounced || chip !== "TODAS" || !!setorId;

    const abrirBolsa = (id: number) =>
        atualizar((p) => p.set("bolsa", String(id)), false);
    const limparFiltros = () => {
        setBusca("");
        setParams(arquivadas ? { arquivadas: "1" } : {}, { replace: true });
    };

    return (
        <>
            <PageHeader
                title="Bolsas"
                description={
                    arquivadas
                        ? "Bolsas que já terminaram e foram para o arquivo."
                        : "Todas as bolsas em consignação, das mais urgentes para as mais tranquilas."
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            onClick={exportar}
                            disabled={exportando}
                            title="Baixa uma planilha do Excel com todas as bolsas ativas que estão na estante"
                        >
                            {exportando ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Download />
                            )}
                            Exportar estante
                        </Button>
                        <Button
                            onClick={() =>
                                atualizar((p) => p.set("nova", "1"), false)
                            }
                        >
                            <Plus /> Nova bolsa
                        </Button>
                    </>
                }
            />

            <div className="space-y-4">
                <div className="flex flex-col gap-3 md:flex-row">
                    <BuscaInput
                        value={busca}
                        onChange={setBusca}
                        placeholder="Fornecedora, código ou peça…"
                        label="Buscar bolsas"
                        className="flex-1"
                    />
                    <div className="flex flex-col-reverse gap-3 sm:flex-row">
                        <Select
                            value={setorId ? String(setorId) : "todos"}
                            onValueChange={(v) =>
                                atualizar((p) =>
                                    v === "todos"
                                        ? p.delete("setorId")
                                        : p.set("setorId", v),
                                )
                            }
                        >
                            <SelectTrigger
                                aria-label="Filtrar por setor"
                                className="h-11 rounded-xl sm:h-12 sm:flex-1 md:w-48"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="todos">
                                    Todos os setores
                                </SelectItem>
                                {(setores.data ?? []).map((s) => (
                                    <SelectItem key={s.id} value={String(s.id)}>
                                        {nomeComSituacao(s)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <fieldset className="bg-muted m-0 flex h-11 min-w-0 shrink-0 items-center sm:h-12 rounded-xl border-0 p-1">
                            <legend className="sr-only">Andamento</legend>
                            {[
                                { valor: false, label: "Em andamento" },
                                { valor: true, label: "Arquivadas" },
                            ].map((opcao) => (
                                <button
                                    key={opcao.label}
                                    type="button"
                                    aria-pressed={arquivadas === opcao.valor}
                                    onClick={() =>
                                        atualizar((p) =>
                                            opcao.valor
                                                ? p.set("arquivadas", "1")
                                                : p.delete("arquivadas"),
                                        )
                                    }
                                    className={cn(
                                        "h-full flex-1 whitespace-nowrap rounded-lg px-3 text-sm sm:flex-none font-medium transition-colors",
                                        arquivadas === opcao.valor
                                            ? "bg-card text-foreground shadow-sm"
                                            : "text-muted-foreground hover:text-foreground",
                                    )}
                                >
                                    {opcao.label}
                                </button>
                            ))}
                        </fieldset>
                    </div>
                </div>

                <ChipsFiltro
                    chips={CHIPS}
                    ativo={chip}
                    contagem={contagem}
                    carregando={query.isPending}
                    dot={chipDot}
                    onChange={(c) =>
                        setParams(chipNaUrl(params, c), { replace: true })
                    }
                />

                {query.isError ? (
                    <ErrorState
                        error={query.error}
                        onRetry={() => query.refetch()}
                    />
                ) : query.isPending ? (
                    <ListaSkeleton />
                ) : visiveis.length === 0 ? (
                    temFiltro ? (
                        <EmptyState
                            icon={SearchX}
                            title="Nada com esses filtros"
                            description="Tente outra busca ou limpe os filtros para ver todas as bolsas."
                            action={
                                <Button
                                    variant="outline"
                                    onClick={limparFiltros}
                                >
                                    Limpar filtros
                                </Button>
                            }
                        />
                    ) : arquivadas ? (
                        <EmptyState
                            icon={ShoppingBag}
                            title="Nenhuma bolsa arquivada"
                            description="Quando uma bolsa termina (devolvida ou doada), arquive para tirar da lista principal."
                        />
                    ) : (
                        <EmptyState
                            icon={ShoppingBag}
                            title="Nenhuma bolsa em andamento"
                            description="Cadastre a primeira bolsa quando uma fornecedora deixar peças."
                            action={
                                <Button
                                    onClick={() =>
                                        atualizar(
                                            (p) => p.set("nova", "1"),
                                            false,
                                        )
                                    }
                                >
                                    <Plus /> Nova bolsa
                                </Button>
                            }
                        />
                    )
                ) : (
                    <>
                        <p
                            className="text-muted-foreground text-sm"
                            aria-live="polite"
                        >
                            {visiveis.length === 1
                                ? "1 bolsa"
                                : `${visiveis.length} bolsas`}
                        </p>
                        <TabelaBolsas bolsas={visiveis} onOpen={abrirBolsa} />
                        <CartoesBolsas bolsas={visiveis} onOpen={abrirBolsa} />
                    </>
                )}
            </div>

            <BolsaDetalheSheet
                bolsaId={bolsaAberta}
                onClose={() => atualizar((p) => p.delete("bolsa"))}
                onEdit={(b) => setEditando(b)}
            />
            <BolsaFormDialog
                open={novaAberta || editando !== null}
                bolsa={editando}
                fornecedoraInicial={fornecedoraInicial}
                onOpenChange={(open) => {
                    if (open) return;
                    setEditando(null);
                    if (novaAberta) {
                        atualizar((p) => {
                            p.delete("nova");
                            p.delete("fornecedoraId");
                        });
                    }
                }}
                onSaved={(b) => {
                    if (novaAberta) abrirBolsa(b.id);
                }}
            />
        </>
    );
}

function ListaSkeleton() {
    return (
        <div className="bg-card divide-y rounded-xl border" aria-busy="true">
            <span className="sr-only">Carregando bolsas…</span>
            {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4">
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="hidden h-4 w-20 md:block" />
                    <Skeleton className="h-7 w-28 rounded-full" />
                </div>
            ))}
        </div>
    );
}

function TabelaBolsas({
    bolsas,
    onOpen,
}: {
    bolsas: Bolsa[];
    onOpen: (id: number) => void;
}) {
    return (
        <div className="bg-card hidden overflow-hidden rounded-xl border shadow-xs md:block">
            <table className="w-full text-sm">
                <thead className="bg-muted/60 text-muted-foreground text-left text-xs font-medium">
                    <tr>
                        <th scope="col" className="px-5 py-3 font-medium">
                            Fornecedora
                        </th>
                        <th scope="col" className="px-3 py-3 font-medium">
                            Setor
                        </th>
                        <th
                            scope="col"
                            className="px-3 py-3 text-right font-medium"
                        >
                            Peças
                        </th>
                        <th
                            scope="col"
                            className="hidden px-3 py-3 font-medium lg:table-cell"
                        >
                            Entrada
                        </th>
                        <th scope="col" className="px-3 py-3 font-medium">
                            Prazo
                        </th>
                        <th scope="col" className="px-3 py-3 font-medium">
                            Situação
                        </th>
                        <th scope="col" className="w-10 px-3 py-3">
                            <span className="sr-only">Abrir</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {bolsas.map((bolsa) => (
                        <tr
                            key={bolsa.id}
                            onClick={() => onOpen(bolsa.id)}
                            className="group hover:bg-accent/60 cursor-pointer transition-colors"
                        >
                            <td className="px-5 py-3.5">
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onOpen(bolsa.id);
                                    }}
                                    className="text-left text-[15px] font-semibold hover:underline"
                                >
                                    {bolsa.fornecedora.nome}
                                </button>
                                <p className="text-muted-foreground font-mono text-xs">
                                    {bolsa.fornecedora.codigo}
                                </p>
                            </td>
                            <td className="px-3 py-3.5">{bolsa.setor.nome}</td>
                            <td className="px-3 py-3.5 text-right">
                                <span className="font-semibold tabular-nums">
                                    {bolsa.totalPecas}
                                </span>
                                {bolsa.quantidadeSemCadastro > 0 ? (
                                    <p className="text-muted-foreground text-xs tabular-nums">
                                        {bolsa.quantidadeSemCadastro} s/
                                        cadastro
                                    </p>
                                ) : null}
                            </td>
                            <td className="text-muted-foreground hidden px-3 py-3.5 tabular-nums lg:table-cell">
                                {formatData(bolsa.dataEntrada)}
                            </td>
                            <td className="px-3 py-3.5">
                                <PrazoInfo bolsa={bolsa} />
                            </td>
                            <td className="px-3 py-3.5">
                                <BolsaPills bolsa={bolsa} />
                            </td>
                            <td className="px-3 py-3.5">
                                <ChevronRight
                                    aria-hidden
                                    className="text-muted-foreground size-4 group-hover:text-foreground"
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function CartoesBolsas({
    bolsas,
    onOpen,
}: {
    bolsas: Bolsa[];
    onOpen: (id: number) => void;
}) {
    return (
        <ul className="space-y-2.5 md:hidden">
            {bolsas.map((bolsa) => (
                <li key={bolsa.id}>
                    <button
                        type="button"
                        onClick={() => onOpen(bolsa.id)}
                        className="bg-card active:bg-accent w-full rounded-xl border p-4 text-left shadow-xs"
                    >
                        <span className="flex items-start justify-between gap-3">
                            <span className="min-w-0">
                                <span className="block truncate text-[15px] font-semibold">
                                    {bolsa.fornecedora.nome}
                                </span>
                                <span className="text-muted-foreground block text-xs">
                                    <span className="font-mono">
                                        {bolsa.fornecedora.codigo}
                                    </span>{" "}
                                    · {bolsa.setor.nome} · {bolsa.totalPecas}{" "}
                                    peças
                                </span>
                            </span>
                            <BolsaPills bolsa={bolsa} size="sm" />
                        </span>
                        <span className="mt-3 flex items-end justify-between border-t pt-3">
                            <PrazoInfo bolsa={bolsa} />
                            <span className="text-muted-foreground text-xs tabular-nums">
                                entrou {formatData(bolsa.dataEntrada)}
                            </span>
                        </span>
                    </button>
                </li>
            ))}
        </ul>
    );
}
