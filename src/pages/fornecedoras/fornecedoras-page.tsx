import {
    ChevronRight,
    Phone,
    Plus,
    Search,
    SearchX,
    Users,
    X,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { BolsaPills } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useFornecedoras } from "@/hooks/queries";
import { useDebounced } from "@/hooks/use-debounced";
import { formatPrazoRelativo } from "@/lib/format";
import type { FornecedoraListItem } from "@/types/api";
import { FornecedoraFormDialog } from "./fornecedora-form-dialog";

function ResumoBolsa({ f }: { f: FornecedoraListItem }) {
    const b = f.bolsaAtiva;
    if (!b)
        return (
            <span className="text-muted-foreground text-sm">
                Sem bolsa no momento
            </span>
        );
    return (
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <BolsaPills bolsa={b} size="sm" />
            <span className="text-muted-foreground text-xs tabular-nums">
                {b.totalPecas} peças
                {b.status === "ATIVA" && b.prazo
                    ? ` · ${formatPrazoRelativo(b.diasParaPrazo)}`
                    : ""}
            </span>
        </span>
    );
}

export function FornecedorasPage() {
    const navigate = useNavigate();
    const [busca, setBusca] = useState("");
    const buscaDebounced = useDebounced(busca.trim());
    const query = useFornecedoras(buscaDebounced);
    const [nova, setNova] = useState(false);
    const lista = query.data ?? [];

    return (
        <>
            <PageHeader
                title="Fornecedoras"
                description="Quem deixa peças no brechó, com a bolsa atual de cada uma."
                actions={
                    <Button onClick={() => setNova(true)}>
                        <Plus /> Nova fornecedora
                    </Button>
                }
            />

            <div className="relative mb-4">
                <Search
                    aria-hidden
                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
                />
                <Input
                    type="search"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    placeholder="Buscar por nome, código ou telefone…"
                    aria-label="Buscar fornecedoras"
                    className="h-12 rounded-xl pr-10 pl-12 text-base md:text-base"
                />
                {busca ? (
                    <button
                        type="button"
                        onClick={() => setBusca("")}
                        aria-label="Limpar busca"
                        className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 rounded p-1"
                    >
                        <X className="size-4" />
                    </button>
                ) : null}
            </div>

            {query.isError ? (
                <ErrorState
                    error={query.error}
                    onRetry={() => query.refetch()}
                />
            ) : query.isPending ? (
                <div className="bg-card divide-y rounded-xl border">
                    {[0, 1, 2, 3, 4].map((i) => (
                        <div
                            key={i}
                            className="flex items-center gap-4 px-5 py-4"
                        >
                            <Skeleton className="h-4 w-48" />
                            <Skeleton className="ml-auto h-6 w-28 rounded-full" />
                        </div>
                    ))}
                </div>
            ) : lista.length === 0 ? (
                buscaDebounced ? (
                    <EmptyState
                        icon={SearchX}
                        title={`Ninguém encontrado para “${buscaDebounced}”`}
                        description="Confira o código ou busque por parte do nome."
                        action={
                            <Button
                                variant="outline"
                                onClick={() => setBusca("")}
                            >
                                Limpar busca
                            </Button>
                        }
                    />
                ) : (
                    <EmptyState
                        icon={Users}
                        title="Nenhuma fornecedora cadastrada"
                        description="Cadastre as fornecedoras para poder registrar as bolsas delas."
                        action={
                            <Button onClick={() => setNova(true)}>
                                <Plus /> Nova fornecedora
                            </Button>
                        }
                    />
                )
            ) : (
                <>
                    <div className="bg-card hidden overflow-hidden rounded-xl border shadow-xs md:block">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/60 text-muted-foreground text-left text-xs">
                                <tr>
                                    <th
                                        scope="col"
                                        className="px-5 py-3 font-medium"
                                    >
                                        Fornecedora
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-3 py-3 font-medium"
                                    >
                                        Telefone
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-3 py-3 font-medium"
                                    >
                                        Bolsa atual
                                    </th>
                                    <th
                                        scope="col"
                                        className="px-3 py-3 text-right font-medium"
                                    >
                                        Arquivadas
                                    </th>
                                    <th scope="col" className="w-10 px-3 py-3">
                                        <span className="sr-only">Abrir</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {lista.map((f) => (
                                    <tr
                                        key={f.id}
                                        onClick={() =>
                                            navigate(`/fornecedoras/${f.id}`)
                                        }
                                        className="group hover:bg-accent/60 cursor-pointer"
                                    >
                                        <td className="px-5 py-3.5">
                                            <Link
                                                to={`/fornecedoras/${f.id}`}
                                                onClick={(e) =>
                                                    e.stopPropagation()
                                                }
                                                className="text-[15px] font-semibold hover:underline"
                                            >
                                                {f.nome}
                                            </Link>
                                            <p className="text-muted-foreground font-mono text-xs">
                                                {f.codigo}
                                            </p>
                                        </td>
                                        <td className="text-muted-foreground px-3 py-3.5 tabular-nums">
                                            {f.telefone ?? "—"}
                                        </td>
                                        <td className="px-3 py-3.5">
                                            <ResumoBolsa f={f} />
                                        </td>
                                        <td className="text-muted-foreground px-3 py-3.5 text-right tabular-nums">
                                            {f.totalArquivadas}
                                        </td>
                                        <td className="px-3 py-3.5">
                                            <ChevronRight
                                                aria-hidden
                                                className="text-muted-foreground size-4"
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <ul className="space-y-2.5 md:hidden">
                        {lista.map((f) => (
                            <li key={f.id}>
                                <Link
                                    to={`/fornecedoras/${f.id}`}
                                    className="bg-card active:bg-accent block rounded-xl border p-4 shadow-xs"
                                >
                                    <span className="flex items-center justify-between gap-2">
                                        <span className="truncate text-[15px] font-semibold">
                                            {f.nome}
                                        </span>
                                        <span className="text-muted-foreground font-mono text-xs">
                                            {f.codigo}
                                        </span>
                                    </span>
                                    {f.telefone ? (
                                        <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                                            <Phone
                                                aria-hidden
                                                className="size-3"
                                            />{" "}
                                            {f.telefone}
                                        </span>
                                    ) : null}
                                    <span className="mt-3 block border-t pt-3">
                                        <ResumoBolsa f={f} />
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            <FornecedoraFormDialog open={nova} onOpenChange={setNova} />
        </>
    );
}
