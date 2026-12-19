import { zodResolver } from "@hookform/resolvers/zod";
import { Layers, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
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
import { useExcluirSetor, useSalvarSetor } from "@/hooks/mutations";
import { useSetores } from "@/hooks/queries";
import type { SetorComContagem } from "@/types/api";

export function SetoresPage() {
    const { data, isPending, isError, error, refetch } = useSetores();
    const [form, setForm] = useState<{ setor: SetorComContagem | null } | null>(
        null,
    );
    const [excluindo, setExcluindo] = useState<SetorComContagem | null>(null);
    const excluir = useExcluirSetor();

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
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((setor) => (
                        <li
                            key={setor.id}
                            className="bg-card flex items-center gap-4 rounded-xl border p-4 shadow-xs"
                        >
                            <span className="bg-brand-soft text-brand flex size-11 shrink-0 items-center justify-center rounded-lg">
                                <Layers aria-hidden className="size-5" />
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold">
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
                                    <p className="text-muted-foreground text-sm">
                                        Vazio
                                    </p>
                                )}
                            </div>
                            <div className="flex">
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    onClick={() => setForm({ setor })}
                                    aria-label={`Renomear ${setor.nome}`}
                                    title="Renomear"
                                >
                                    <Pencil />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-danger-text hover:bg-danger-soft hover:text-danger-fg"
                                    onClick={() => setExcluindo(setor)}
                                    aria-label={`Excluir ${setor.nome}`}
                                    title="Excluir"
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}

            <SetorFormDialog
                open={form !== null}
                setor={form?.setor ?? null}
                onOpenChange={(open) => !open && setForm(null)}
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
