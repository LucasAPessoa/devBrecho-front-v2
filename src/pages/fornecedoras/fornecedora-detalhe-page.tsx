import {
    ArchiveRestore,
    ArrowLeft,
    History,
    Pencil,
    Phone,
    Plus,
    ShoppingBag,
    Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { PrazoInfo } from "@/components/prazo-info";
import { EmptyState, ErrorState } from "@/components/states";
import { BolsaPills } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useArquivarBolsa, useExcluirFornecedora } from "@/hooks/mutations";
import { useFornecedora } from "@/hooks/queries";
import { formatData, plural } from "@/lib/format";
import { FornecedoraFormDialog } from "./fornecedora-form-dialog";

export function FornecedoraDetalhePage() {
    const id = Number(useParams().id);
    const navigate = useNavigate();
    const { data: f, isPending, isError, error, refetch } = useFornecedora(id);
    const excluir = useExcluirFornecedora();
    const desarquivar = useArquivarBolsa();
    const [editando, setEditando] = useState(false);
    const [confirmar, setConfirmar] = useState(false);

    const voltar = (
        <Link
            to="/fornecedoras"
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm font-medium"
        >
            <ArrowLeft className="size-4" /> Fornecedoras
        </Link>
    );

    if (isError) {
        return (
            <>
                <div className="mb-4">{voltar}</div>
                <ErrorState error={error} onRetry={() => refetch()} />
            </>
        );
    }
    if (isPending) {
        return (
            <div className="space-y-6">
                {voltar}
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-48 w-full" />
            </div>
        );
    }

    const bolsa = f.bolsaAtiva;
    const totalBolsas = f.arquivadas.length + (bolsa ? 1 : 0);

    return (
        <>
            <PageHeader
                eyebrow={voltar}
                title={f.nome}
                description={
                    <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>
                            Código{" "}
                            <span className="text-foreground font-mono font-medium">
                                {f.codigo}
                            </span>
                        </span>
                        {f.telefone ? (
                            <span className="inline-flex items-center gap-1">
                                <Phone aria-hidden className="size-3.5" />{" "}
                                {f.telefone}
                            </span>
                        ) : null}
                        <span>
                            {plural(
                                totalBolsas,
                                "bolsa no histórico",
                                "bolsas no histórico",
                            )}
                        </span>
                    </span>
                }
                actions={
                    <>
                        <Button
                            variant="outline"
                            onClick={() => setEditando(true)}
                        >
                            <Pencil /> Editar
                        </Button>
                        <Button
                            variant="ghost"
                            className="text-danger-text hover:bg-danger-soft hover:text-danger-fg"
                            onClick={() => setConfirmar(true)}
                        >
                            <Trash2 /> Excluir
                        </Button>
                    </>
                }
            />

            <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
                <section aria-labelledby="bolsa-atual">
                    <h2
                        id="bolsa-atual"
                        className="text-muted-foreground mb-3 text-xs font-semibold tracking-wider uppercase"
                    >
                        Bolsa atual
                    </h2>
                    {bolsa ? (
                        <Link
                            to={`/bolsas?bolsa=${bolsa.id}`}
                            className="bg-card block rounded-xl border p-5 shadow-xs transition-colors hover:border-border-strong"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-muted-foreground text-xs">
                                        Setor
                                    </p>
                                    <p className="font-semibold">
                                        {bolsa.setor.nome}
                                    </p>
                                </div>
                                <BolsaPills bolsa={bolsa} />
                            </div>
                            <dl className="mt-4 grid grid-cols-3 gap-3 border-t pt-4 text-sm">
                                <div>
                                    <dt className="text-muted-foreground text-xs">
                                        Entrada
                                    </dt>
                                    <dd className="font-medium tabular-nums">
                                        {formatData(bolsa.dataEntrada)}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">
                                        Peças
                                    </dt>
                                    <dd className="font-medium tabular-nums">
                                        {bolsa.totalPecas}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="text-muted-foreground text-xs">
                                        Prazo
                                    </dt>
                                    <dd>
                                        <PrazoInfo bolsa={bolsa} />
                                    </dd>
                                </div>
                            </dl>
                            <p className="text-brand mt-4 text-sm font-medium">
                                Abrir bolsa →
                            </p>
                        </Link>
                    ) : (
                        <EmptyState
                            icon={ShoppingBag}
                            title="Sem bolsa no momento"
                            description={`${f.nome.split(" ")[0]} não tem bolsa em andamento.`}
                            action={
                                <Button asChild>
                                    <Link
                                        to={`/bolsas?nova=1&fornecedoraId=${f.id}`}
                                    >
                                        <Plus /> Nova bolsa
                                    </Link>
                                </Button>
                            }
                            className="py-10"
                        />
                    )}
                </section>

                <section aria-labelledby="historico">
                    <h2
                        id="historico"
                        className="text-muted-foreground mb-3 text-xs font-semibold tracking-wider uppercase"
                    >
                        Histórico ({f.arquivadas.length})
                    </h2>
                    {f.arquivadas.length === 0 ? (
                        <EmptyState
                            icon={History}
                            title="Nenhuma bolsa arquivada"
                            description="As bolsas encerradas desta fornecedora aparecem aqui."
                            className="py-10"
                        />
                    ) : (
                        <ol className="bg-card divide-y rounded-xl border shadow-xs">
                            {f.arquivadas.map((b) => (
                                <li
                                    key={b.id}
                                    className="flex items-center gap-3 px-4 py-3"
                                >
                                    <Link
                                        to={`/bolsas?bolsa=${b.id}`}
                                        className="min-w-0 flex-1 hover:underline"
                                    >
                                        <p className="text-sm font-medium tabular-nums">
                                            {formatData(b.dataEntrada)} →{" "}
                                            {formatData(b.arquivadaEm)}
                                        </p>
                                        <p className="text-muted-foreground text-xs">
                                            {b.setor.nome} · {b.totalPecas}{" "}
                                            peças
                                        </p>
                                    </Link>
                                    <BolsaPills
                                        bolsa={{ ...b, arquivadaEm: null }}
                                        size="sm"
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon-sm"
                                        disabled={
                                            !!bolsa || desarquivar.isPending
                                        }
                                        onClick={() =>
                                            desarquivar.mutate({
                                                id: b.id,
                                                arquivar: false,
                                            })
                                        }
                                        aria-label="Desarquivar bolsa"
                                        title={
                                            bolsa
                                                ? "Já existe uma bolsa em andamento"
                                                : "Desarquivar"
                                        }
                                    >
                                        <ArchiveRestore />
                                    </Button>
                                </li>
                            ))}
                        </ol>
                    )}
                </section>
            </div>

            <FornecedoraFormDialog
                open={editando}
                onOpenChange={setEditando}
                fornecedora={f}
            />
            <ConfirmDialog
                open={confirmar}
                onOpenChange={setConfirmar}
                title={`Excluir ${f.nome}?`}
                description={
                    totalBolsas > 0
                        ? "Esta fornecedora tem bolsas registradas, então o sistema não vai deixar excluir. Exclua ou mantenha o histórico das bolsas antes."
                        : "A fornecedora sai da lista. Não dá para desfazer."
                }
                confirmLabel="Excluir fornecedora"
                pending={excluir.isPending}
                onConfirm={() =>
                    excluir.mutate(f.id, {
                        onSuccess: () =>
                            navigate("/fornecedoras", { replace: true }),
                        onSettled: () => setConfirmar(false),
                    })
                }
            />
        </>
    );
}
