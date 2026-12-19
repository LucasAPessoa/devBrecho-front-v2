import {
    Archive,
    ArchiveRestore,
    HeartHandshake,
    Pencil,
    Phone,
    RotateCcw,
    Trash2,
    Undo2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { ErrorState } from "@/components/states";
import { BolsaPills } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useArquivarBolsa,
    useExcluirBolsa,
    useMudarStatusBolsa,
} from "@/hooks/mutations";
import { useBolsa } from "@/hooks/queries";
import { formatData, formatPrazoRelativo, plural } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Bolsa } from "@/types/api";

interface Props {
    bolsaId: number | null;
    onClose: () => void;
    onEdit: (bolsa: Bolsa) => void;
}

const DESTAQUE: Record<Bolsa["situacaoPrazo"], string> = {
    VENCIDA: "border-danger-border bg-danger-soft text-danger-fg",
    VENCE_EM_BREVE: "border-warning-border bg-warning-soft text-warning-fg",
    NO_PRAZO: "border-success-border bg-success-soft text-success-fg",
    SEM_MENSAGEM: "border-neutral-border bg-neutral-soft text-neutral-fg",
};

export function BolsaDetalheSheet({ bolsaId, onClose, onEdit }: Props) {
    return (
        <Sheet
            open={bolsaId !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <SheetContent
                side="right"
                className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md"
            >
                {bolsaId !== null ? (
                    <Conteudo id={bolsaId} onClose={onClose} onEdit={onEdit} />
                ) : null}
            </SheetContent>
        </Sheet>
    );
}

function Conteudo({
    id,
    onClose,
    onEdit,
}: {
    id: number;
    onClose: () => void;
    onEdit: (b: Bolsa) => void;
}) {
    const { data: bolsa, isPending, isError, error, refetch } = useBolsa(id);
    const status = useMudarStatusBolsa();
    const arquivar = useArquivarBolsa();
    const excluir = useExcluirBolsa();
    const [confirmar, setConfirmar] = useState(false);

    if (isPending) {
        return (
            <div className="space-y-4 p-6">
                <SheetTitle className="sr-only">Carregando bolsa</SheetTitle>
                <SheetDescription className="sr-only">Aguarde</SheetDescription>
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-7 w-48" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        );
    }
    if (isError) {
        return (
            <div className="p-6 pt-14">
                <SheetTitle className="sr-only">Erro</SheetTitle>
                <SheetDescription className="sr-only">
                    Não foi possível carregar a bolsa
                </SheetDescription>
                <ErrorState error={error} onRetry={() => refetch()} />
            </div>
        );
    }

    const ativa = bolsa.status === "ATIVA";
    const arquivada = bolsa.arquivadaEm !== null;
    const ocupado = status.isPending || arquivar.isPending;

    return (
        <>
            <div className="border-b px-6 pt-6 pb-5">
                <p className="text-muted-foreground font-mono text-xs">
                    {bolsa.fornecedora.codigo}
                </p>
                <SheetTitle className="mt-1 pr-8 text-xl font-semibold tracking-tight">
                    {bolsa.fornecedora.nome}
                </SheetTitle>
                <SheetDescription className="text-muted-foreground mt-1 flex items-center gap-3 text-sm">
                    <span>Setor {bolsa.setor.nome}</span>
                    {bolsa.fornecedora.telefone ? (
                        <span className="inline-flex items-center gap-1">
                            <Phone aria-hidden className="size-3.5" />
                            {bolsa.fornecedora.telefone}
                        </span>
                    ) : null}
                </SheetDescription>
                <div className="mt-3">
                    <BolsaPills bolsa={bolsa} />
                </div>
            </div>

            <div className="space-y-6 px-6 py-5">
                {ativa ? (
                    <div
                        className={cn(
                            "rounded-xl border px-4 py-3",
                            DESTAQUE[bolsa.situacaoPrazo],
                        )}
                    >
                        <p className="text-lg font-semibold first-letter:uppercase">
                            {bolsa.prazo
                                ? formatPrazoRelativo(bolsa.diasParaPrazo)
                                : "Prazo ainda não começou"}
                        </p>
                        <p className="text-sm opacity-85">
                            {bolsa.prazo
                                ? `Prazo em ${formatData(bolsa.prazo)}. Mensagem enviada em ${formatData(bolsa.dataMensagem)}.`
                                : "Envie a mensagem para a fornecedora e registre a data aqui."}
                        </p>
                    </div>
                ) : null}

                <dl className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm">
                    <Info
                        label="Entrada"
                        valor={formatData(bolsa.dataEntrada)}
                    />
                    <Info
                        label="Mensagem"
                        valor={
                            bolsa.dataMensagem
                                ? formatData(bolsa.dataMensagem)
                                : "Não enviada"
                        }
                    />
                    <Info label="Prazo" valor={formatData(bolsa.prazo)} />
                    <Info
                        label="Total de peças"
                        valor={String(bolsa.totalPecas)}
                    />
                    {arquivada ? (
                        <Info
                            label="Arquivada em"
                            valor={formatData(bolsa.arquivadaEm)}
                        />
                    ) : null}
                </dl>

                <section>
                    <h3 className="mb-2 text-sm font-semibold">
                        Peças cadastradas{" "}
                        <span className="text-muted-foreground font-normal">
                            ({bolsa.pecas.length})
                        </span>
                    </h3>
                    {bolsa.pecas.length ? (
                        <ul className="flex flex-wrap gap-1.5">
                            {bolsa.pecas.map((codigo) => (
                                <li
                                    key={codigo}
                                    className="bg-secondary rounded-md px-2 py-1 font-mono text-xs font-medium"
                                >
                                    {codigo}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-muted-foreground text-sm">
                            Nenhuma peça com código.
                        </p>
                    )}
                    {bolsa.quantidadeSemCadastro > 0 ? (
                        <p className="text-muted-foreground mt-2 text-sm">
                            +{" "}
                            {plural(
                                bolsa.quantidadeSemCadastro,
                                "peça sem cadastro",
                                "peças sem cadastro",
                            )}
                        </p>
                    ) : null}
                </section>

                {bolsa.observacoes ? (
                    <section>
                        <h3 className="mb-1 text-sm font-semibold">
                            Observações
                        </h3>
                        <p className="bg-muted rounded-lg px-3 py-2 text-sm whitespace-pre-line">
                            {bolsa.observacoes}
                        </p>
                    </section>
                ) : null}

                <Link
                    to={`/fornecedoras/${bolsa.fornecedora.id}`}
                    className="text-brand inline-block text-sm font-medium hover:underline"
                >
                    Ver histórico da fornecedora →
                </Link>
            </div>

            <div className="bg-card sticky bottom-0 mt-auto space-y-2 border-t px-6 py-4">
                <div className="grid grid-cols-2 gap-2">
                    {ativa ? (
                        <>
                            <Button
                                variant="outline"
                                disabled={ocupado}
                                onClick={() =>
                                    status.mutate({
                                        id: bolsa.id,
                                        status: "DEVOLVIDA",
                                    })
                                }
                            >
                                <Undo2 className="text-info-text" /> Devolvida
                            </Button>
                            <Button
                                variant="outline"
                                disabled={ocupado}
                                onClick={() =>
                                    status.mutate({
                                        id: bolsa.id,
                                        status: "DOADA",
                                    })
                                }
                            >
                                <HeartHandshake className="text-violet-text" />{" "}
                                Doada
                            </Button>
                        </>
                    ) : (
                        <Button
                            variant="outline"
                            className="col-span-2"
                            disabled={ocupado}
                            onClick={() =>
                                status.mutate({ id: bolsa.id, status: "ATIVA" })
                            }
                        >
                            <RotateCcw /> Voltar para ativa
                        </Button>
                    )}
                    <Button onClick={() => onEdit(bolsa)}>
                        <Pencil /> Editar
                    </Button>
                    <Button
                        variant="outline"
                        disabled={ocupado}
                        onClick={() =>
                            arquivar.mutate({
                                id: bolsa.id,
                                arquivar: !arquivada,
                            })
                        }
                    >
                        {arquivada ? <ArchiveRestore /> : <Archive />}
                        {arquivada ? "Desarquivar" : "Arquivar"}
                    </Button>
                </div>
                <Button
                    variant="ghost"
                    className="w-full text-danger-text hover:bg-danger-soft hover:text-danger-fg"
                    onClick={() => setConfirmar(true)}
                >
                    <Trash2 /> Excluir bolsa
                </Button>
            </div>

            <ConfirmDialog
                open={confirmar}
                onOpenChange={setConfirmar}
                title="Excluir esta bolsa?"
                description={`A bolsa de ${bolsa.fornecedora.nome} e as ${bolsa.pecas.length} peças cadastradas nela serão apagadas. Não dá para desfazer. Se a bolsa só terminou, prefira arquivar.`}
                confirmLabel="Excluir bolsa"
                pending={excluir.isPending}
                onConfirm={() =>
                    excluir.mutate(bolsa.id, {
                        onSuccess: () => {
                            setConfirmar(false);
                            onClose();
                        },
                    })
                }
            />
        </>
    );
}

function Info({ label, valor }: { label: string; valor: string }) {
    return (
        <div>
            <dt className="text-muted-foreground text-xs">{label}</dt>
            <dd className="mt-0.5 font-medium tabular-nums">{valor}</dd>
        </div>
    );
}
