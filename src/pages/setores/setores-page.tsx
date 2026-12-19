import { zodResolver } from "@hookform/resolvers/zod";
import {
    EyeOff,
    Layers,
    Loader2,
    Pencil,
    Plus,
    RotateCcw,
    Trash2,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { z } from "zod";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { PageHeader } from "@/components/page-header";
import { EmptyState, ErrorState } from "@/components/states";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useAlterarAtivoSetor,
    useExcluirSetor,
    useSalvarSetor,
} from "@/hooks/mutations";
import { useSetores } from "@/hooks/queries";
import { cn } from "@/lib/utils";
import type { SetorComContagem } from "@/types/api";

export function SetoresPage() {
    const { data, isPending, isError, error, refetch } = useSetores();
    const [form, setForm] = useState<{ setor: SetorComContagem | null } | null>(
        null,
    );
    const [excluindo, setExcluindo] = useState<SetorComContagem | null>(null);
    const [desativando, setDesativando] = useState<SetorComContagem | null>(
        null,
    );
    const excluir = useExcluirSetor();
    const alterarAtivo = useAlterarAtivoSetor();
    const ativos = (data ?? []).filter((s) => s.ativo);
    const desativados = (data ?? []).filter((s) => !s.ativo);

    return (
        <>
            <PageHeader
                title="Setores"
                description="Onde as bolsas ficam guardadas na loja."
                actions={
                    <Button onClick={() => setForm({ setor: null })}>
                        <Plus /> Novo setor
                    </Button>
                }
            />

            {isError ? (
                <ErrorState error={error} onRetry={() => refetch()} />
            ) : isPending ? (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {[0, 1, 2, 3, 4, 5].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                    ))}
                </div>
            ) : data.length === 0 ? (
                <EmptyState
                    icon={Layers}
                    title="Nenhum setor cadastrado"
                    description="Crie os setores (ex.: Arara A, Prateleira 2) para saber onde cada bolsa está."
                    action={
                        <Button onClick={() => setForm({ setor: null })}>
                            <Plus /> Novo setor
                        </Button>
                    }
                />
            ) : (
                <div className="space-y-8">
                    {ativos.length > 0 ? (
                        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {ativos.map((setor) => (
                                <SetorCard
                                    key={setor.id}
                                    setor={setor}
                                    onRenomear={() => setForm({ setor })}
                                    onDesativar={() => setDesativando(setor)}
                                    onExcluir={() => setExcluindo(setor)}
                                />
                            ))}
                        </ul>
                    ) : (
                        <p className="text-muted-foreground text-sm">
                            Todos os setores estão desativados. Reative um
                            abaixo ou crie um novo para cadastrar bolsas.
                        </p>
                    )}

                    {desativados.length > 0 ? (
                        <section aria-labelledby="titulo-desativados">
                            <h2
                                id="titulo-desativados"
                                className="text-muted-foreground mb-1 text-xs font-semibold tracking-wider uppercase"
                            >
                                Desativados · {desativados.length}
                            </h2>
                            <p className="text-muted-foreground mb-3 text-sm">
                                Não aparecem ao cadastrar ou mudar uma bolsa de
                                setor. As bolsas que já estão neles continuam
                                lá.
                            </p>
                            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {desativados.map((setor) => (
                                    <SetorCard
                                        key={setor.id}
                                        setor={setor}
                                        onRenomear={() => setForm({ setor })}
                                        onReativar={() =>
                                            alterarAtivo.mutate({
                                                id: setor.id,
                                                ativo: true,
                                            })
                                        }
                                        reativando={
                                            alterarAtivo.isPending &&
                                            alterarAtivo.variables?.id ===
                                                setor.id
                                        }
                                        onExcluir={() => setExcluindo(setor)}
                                    />
                                ))}
                            </ul>
                        </section>
                    ) : null}
                </div>
            )}

            <SetorFormDialog
                open={form !== null}
                setor={form?.setor ?? null}
                onOpenChange={(open) => !open && setForm(null)}
            />
            <ConfirmDialog
                open={desativando !== null}
                onOpenChange={(open) => !open && setDesativando(null)}
                title={`Desativar o setor ${desativando?.nome ?? ""}?`}
                description={
                    desativando && desativando.bolsasAtivas > 0
                        ? `Ele deixa de aparecer ao cadastrar bolsas. As ${desativando.bolsasAtivas} bolsa(s) que estão nele continuam lá até alguém mudar o setor. Dá para reativar depois.`
                        : "Ele deixa de aparecer ao cadastrar ou mudar bolsas de setor. Dá para reativar depois."
                }
                confirmLabel="Desativar setor"
                pending={alterarAtivo.isPending}
                pendingLabel="Desativando…"
                onConfirm={() =>
                    desativando &&
                    alterarAtivo.mutate(
                        { id: desativando.id, ativo: false },
                        { onSettled: () => setDesativando(null) },
                    )
                }
            />
            <ConfirmDialog
                open={excluindo !== null}
                onOpenChange={(open) => !open && setExcluindo(null)}
                title={`Excluir o setor ${excluindo?.nome ?? ""}?`}
                description={
                    excluindo && excluindo.bolsasAtivas > 0
                        ? "Este setor ainda tem bolsas. Mova as bolsas para outro setor antes de excluir."
                        : "Só dá para excluir setores sem nenhuma bolsa registrada."
                }
                confirmLabel="Excluir setor"
                pending={excluir.isPending}
                onConfirm={() =>
                    excluindo &&
                    excluir.mutate(excluindo.id, {
                        onSettled: () => setExcluindo(null),
                    })
                }
            />
        </>
    );
}

function SetorCard({
    setor,
    onRenomear,
    onDesativar,
    onReativar,
    reativando = false,
    onExcluir,
}: {
    setor: SetorComContagem;
    onRenomear: () => void;
    onDesativar?: () => void;
    onReativar?: () => void;
    reativando?: boolean;
    onExcluir: () => void;
}) {
    return (
        <li
            className={cn(
                "flex items-center gap-4 rounded-xl border p-4",
                setor.ativo ? "bg-card shadow-xs" : "bg-muted/40 border-dashed",
            )}
        >
            <span
                className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-lg",
                    setor.ativo
                        ? "bg-brand-soft text-brand"
                        : "bg-muted text-muted-foreground",
                )}
            >
                <Layers aria-hidden className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
                <p
                    className={cn(
                        "truncate font-semibold",
                        !setor.ativo && "text-muted-foreground",
                    )}
                >
                    {setor.nome}
                </p>
                {setor.bolsasAtivas > 0 ? (
                    <Link
                        to={`/bolsas?setorId=${setor.id}`}
                        className="text-muted-foreground hover:text-foreground text-sm hover:underline"
                    >
                        <strong className="text-foreground tabular-nums">
                            {setor.bolsasAtivas}
                        </strong>{" "}
                        {setor.bolsasAtivas === 1
                            ? "bolsa ativa"
                            : "bolsas ativas"}
                    </Link>
                ) : (
                    <p className="text-muted-foreground text-sm">Vazio</p>
                )}
            </div>
            <div className="flex items-center">
                {onReativar ? (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onReativar}
                        disabled={reativando}
                        aria-label={`Reativar ${setor.nome}`}
                    >
                        {reativando ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            <RotateCcw />
                        )}
                        Reativar
                    </Button>
                ) : null}
                <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onRenomear}
                    aria-label={`Renomear ${setor.nome}`}
                    title="Renomear"
                >
                    <Pencil />
                </Button>
                {onDesativar ? (
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={onDesativar}
                        aria-label={`Desativar ${setor.nome}`}
                        title="Desativar"
                    >
                        <EyeOff />
                    </Button>
                ) : null}
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-danger-text hover:bg-danger-soft hover:text-danger-fg"
                    onClick={onExcluir}
                    aria-label={`Excluir ${setor.nome}`}
                    title="Excluir"
                >
                    <Trash2 />
                </Button>
            </div>
        </li>
    );
}

const schema = z.object({
    nome: z.string().trim().min(1, "Informe o nome do setor"),
});
type Values = z.infer<typeof schema>;

function SetorFormDialog({
    open,
    setor,
    onOpenChange,
}: {
    open: boolean;
    setor: SetorComContagem | null;
    onOpenChange: (open: boolean) => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>
                        {setor ? "Renomear setor" : "Novo setor"}
                    </DialogTitle>
                    <DialogDescription>
                        Um nome que a equipe reconheça na loja.
                    </DialogDescription>
                </DialogHeader>
                {open ? (
                    <SetorForm
                        setor={setor}
                        onDone={() => onOpenChange(false)}
                    />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}

function SetorForm({
    setor,
    onDone,
}: {
    setor: SetorComContagem | null;
    onDone: () => void;
}) {
    const salvar = useSalvarSetor();
    const form = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: { nome: setor?.nome ?? "" },
    });
    const erro = form.formState.errors.nome?.message;

    return (
        <form
            noValidate
            className="space-y-4"
            onSubmit={form.handleSubmit((v) =>
                salvar.mutate(
                    { id: setor?.id, input: v },
                    { onSuccess: onDone },
                ),
            )}
        >
            <div className="space-y-2">
                <Label htmlFor="nome-setor">Nome</Label>
                <Input
                    id="nome-setor"
                    placeholder="Ex.: Arara A"
                    aria-invalid={!!erro}
                    {...form.register("nome")}
                />
                {erro ? (
                    <p className="text-sm text-danger-text">{erro}</p>
                ) : null}
            </div>
            <DialogFooter>
                <Button
                    type="button"
                    variant="outline"
                    onClick={onDone}
                    disabled={salvar.isPending}
                >
                    Cancelar
                </Button>
                <Button type="submit" disabled={salvar.isPending}>
                    {salvar.isPending ? (
                        <Loader2 className="animate-spin" />
                    ) : null}
                    Salvar
                </Button>
            </DialogFooter>
        </form>
    );
}
