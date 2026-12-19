import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
import { useSalvarFornecedora } from "@/hooks/mutations";
import type { Fornecedora } from "@/types/api";

const schema = z.object({
    codigo: z.string().trim().min(1, "Informe o código"),
    nome: z.string().trim().min(2, "Informe o nome"),
    telefone: z.string().trim(),
});
type Values = z.infer<typeof schema>;

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    fornecedora?: Fornecedora | null;
}

export function FornecedoraFormDialog({
    open,
    onOpenChange,
    fornecedora,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>
                        {fornecedora
                            ? "Editar fornecedora"
                            : "Nova fornecedora"}
                    </DialogTitle>
                    <DialogDescription>
                        O código é o mesmo usado nas etiquetas das peças.
                    </DialogDescription>
                </DialogHeader>
                {open ? (
                    <Formulario
                        fornecedora={fornecedora ?? null}
                        onDone={() => onOpenChange(false)}
                    />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}

function Formulario({
    fornecedora,
    onDone,
}: {
    fornecedora: Fornecedora | null;
    onDone: () => void;
}) {
    const salvar = useSalvarFornecedora();
    const form = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: {
            codigo: fornecedora?.codigo ?? "",
            nome: fornecedora?.nome ?? "",
            telefone: fornecedora?.telefone ?? "",
        },
    });
    const { errors } = form.formState;

    const onSubmit = (values: Values) =>
        salvar.mutate(
            {
                id: fornecedora?.id,
                input: {
                    codigo: values.codigo,
                    nome: values.nome,
                    telefone: values.telefone || null,
                },
            },
            { onSuccess: onDone },
        );

    return (
        <form
            onSubmit={form.handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
        >
            <div className="grid grid-cols-[7rem_1fr] gap-3">
                <div className="space-y-2">
                    <Label htmlFor="codigo">Código</Label>
                    <Input
                        id="codigo"
                        autoComplete="off"
                        aria-invalid={!!errors.codigo}
                        {...form.register("codigo")}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="nome">Nome</Label>
                    <Input
                        id="nome"
                        autoComplete="off"
                        aria-invalid={!!errors.nome}
                        {...form.register("nome")}
                    />
                </div>
            </div>
            {errors.codigo || errors.nome ? (
                <p className="text-sm text-danger-text">
                    {errors.codigo?.message ?? errors.nome?.message}
                </p>
            ) : null}
            <div className="space-y-2">
                <Label htmlFor="telefone">Telefone (opcional)</Label>
                <Input
                    id="telefone"
                    type="tel"
                    inputMode="tel"
                    placeholder="(11) 98765-4321"
                    {...form.register("telefone")}
                />
            </div>
            <DialogFooter className="pt-2">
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
                    {fornecedora ? "Salvar" : "Cadastrar"}
                </Button>
            </DialogFooter>
        </form>
    );
}
