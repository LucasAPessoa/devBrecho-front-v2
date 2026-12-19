import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { FornecedoraCombobox } from "@/components/fornecedora-combobox";
import { PecasInput } from "@/components/pecas-input";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAtualizarBolsa, useCriarBolsa } from "@/hooks/mutations";
import { useFornecedoras, useSetores } from "@/hooks/queries";
import { hojeISO } from "@/lib/format";
import { nomeComSituacao, setoresParaEscolha } from "@/lib/setores";
import type { Bolsa, BolsaInput } from "@/types/api";

const schema = z.object({
    fornecedoraId: z
        .number({ required_error: "Escolha a fornecedora" })
        .int()
        .positive("Escolha a fornecedora"),
    setorId: z
        .number({ required_error: "Escolha o setor" })
        .int()
        .positive("Escolha o setor"),
    dataEntrada: z.string().min(1, "Informe a data de entrada"),
    dataMensagem: z.string(),
    pecas: z.array(z.string()),
    quantidadeSemCadastro: z.coerce
        .number({ invalid_type_error: "Use um número" })
        .int("Use um número inteiro")
        .min(0, "Não pode ser negativo"),
    observacoes: z.string(),
});
type Values = z.infer<typeof schema>;

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    bolsa?: Bolsa | null;
    fornecedoraInicial?: number;
    onSaved?: (bolsa: Bolsa) => void;
}

function Secao({
    numero,
    titulo,
    children,
}: {
    numero: number;
    titulo: string;
    children: ReactNode;
}) {
    return (
        <fieldset className="space-y-4">
            <legend className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <span className="bg-brand-soft text-brand flex size-6 items-center justify-center rounded-full text-xs tabular-nums">
                    {numero}
                </span>
                {titulo}
            </legend>
            {children}
        </fieldset>
    );
}

function Erro({ children }: { children?: string }) {
    return children ? (
        <p className="text-sm text-danger-text">{children}</p>
    ) : null;
}

export function BolsaFormDialog({
    open,
    onOpenChange,
    bolsa,
    fornecedoraInicial,
    onSaved,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto p-0 sm:max-w-2xl">
                <DialogHeader className="border-b px-6 pt-6 pb-4">
                    <DialogTitle>
                        {bolsa ? "Editar bolsa" : "Nova bolsa"}
                    </DialogTitle>
                    <DialogDescription>
                        {bolsa
                            ? `Bolsa de ${bolsa.fornecedora.nome}.`
                            : "Registre as peças que a fornecedora deixou."}
                    </DialogDescription>
                </DialogHeader>
                {open ? (
                    <BolsaForm
                        bolsa={bolsa ?? null}
                        fornecedoraInicial={fornecedoraInicial}
                        onCancel={() => onOpenChange(false)}
                        onSaved={(b) => {
                            onOpenChange(false);
                            onSaved?.(b);
                        }}
                    />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}

function BolsaForm({
    bolsa,
    fornecedoraInicial,
    onCancel,
    onSaved,
}: {
    bolsa: Bolsa | null;
    fornecedoraInicial?: number;
    onCancel: () => void;
    onSaved: (bolsa: Bolsa) => void;
}) {
    const fornecedoras = useFornecedoras("");
    const setores = useSetores();
    const criar = useCriarBolsa();
    const atualizar = useAtualizarBolsa();

    const form = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: bolsa
            ? {
                  fornecedoraId: bolsa.fornecedora.id,
                  setorId: bolsa.setor.id,
                  dataEntrada: bolsa.dataEntrada,
                  dataMensagem: bolsa.dataMensagem ?? "",
                  pecas: bolsa.pecas,
                  quantidadeSemCadastro: bolsa.quantidadeSemCadastro,
                  observacoes: bolsa.observacoes ?? "",
              }
            : {
                  fornecedoraId: fornecedoraInicial,
                  setorId: undefined,
                  dataEntrada: hojeISO(),
                  dataMensagem: "",
                  pecas: [],
                  quantidadeSemCadastro: 0,
                  observacoes: "",
              },
    });
    const { errors } = form.formState;
    const pending = criar.isPending || atualizar.isPending;

    const onSubmit = async (values: Values) => {
        const input: BolsaInput = {
            fornecedoraId: values.fornecedoraId,
            setorId: values.setorId,
            dataEntrada: values.dataEntrada,
            dataMensagem: values.dataMensagem || null,
            quantidadeSemCadastro: values.quantidadeSemCadastro,
            observacoes: values.observacoes.trim() || null,
            pecas: values.pecas,
        };
        try {
            const salva = bolsa
                ? await atualizar.mutateAsync({ id: bolsa.id, input })
                : await criar.mutateAsync(input);
            onSaved(salva);
        } catch {
            // O toast de erro já saiu no onError da mutation; o form fica aberto.
        }
    };

    const pecas = form.watch("pecas");
    const semCadastro = Number(form.watch("quantidadeSemCadastro")) || 0;

    return (
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="space-y-8 px-6 py-6">
                <Secao numero={1} titulo="Fornecedora e setor">
                    <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
                        <div className="space-y-2">
                            <Label htmlFor="fornecedora">Fornecedora</Label>
                            <Controller
                                control={form.control}
                                name="fornecedoraId"
                                render={({ field }) => (
                                    <FornecedoraCombobox
                                        id="fornecedora"
                                        fornecedoras={fornecedoras.data ?? []}
                                        loading={fornecedoras.isPending}
                                        value={field.value}
                                        onChange={field.onChange}
                                        bolsaAtualId={bolsa?.id}
                                        invalid={!!errors.fornecedoraId}
                                    />
                                )}
                            />
                            <Erro>{errors.fornecedoraId?.message}</Erro>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="setor">Setor</Label>
                            <Controller
                                control={form.control}
                                name="setorId"
                                render={({ field }) => (
                                    <Select
                                        value={
                                            field.value
                                                ? String(field.value)
                                                : ""
                                        }
                                        onValueChange={(v) =>
                                            field.onChange(Number(v))
                                        }
                                    >
                                        <SelectTrigger
                                            id="setor"
                                            aria-invalid={!!errors.setorId}
                                        >
                                            <SelectValue placeholder="Escolha o setor" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {setoresParaEscolha(
                                                setores.data ?? [],
                                                bolsa?.setor.id,
                                            ).map((s) => (
                                                <SelectItem
                                                    key={s.id}
                                                    value={String(s.id)}
                                                >
                                                    {nomeComSituacao(s)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            <Erro>{errors.setorId?.message}</Erro>
                        </div>
                    </div>
                </Secao>

                <Secao numero={2} titulo="Datas">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="dataEntrada">
                                Entrada da bolsa
                            </Label>
                            <Input
                                id="dataEntrada"
                                type="date"
                                {...form.register("dataEntrada")}
                            />
                            <Erro>{errors.dataEntrada?.message}</Erro>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dataMensagem">
                                Mensagem enviada em
                            </Label>
                            <Input
                                id="dataMensagem"
                                type="date"
                                {...form.register("dataMensagem")}
                            />
                            <p className="text-muted-foreground text-xs">
                                Deixe vazio se a fornecedora ainda não foi
                                avisada. O prazo é calculado a partir desta
                                data.
                            </p>
                        </div>
                    </div>
                </Secao>

                <Secao numero={3} titulo="Peças">
                    <div className="space-y-2">
                        <Label htmlFor="pecas">
                            Códigos das peças cadastradas
                        </Label>
                        <Controller
                            control={form.control}
                            name="pecas"
                            render={({ field }) => (
                                <PecasInput
                                    id="pecas"
                                    value={field.value}
                                    onChange={field.onChange}
                                />
                            )}
                        />
                    </div>
                    <div className="grid items-end gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="semCadastro">
                                Peças sem cadastro
                            </Label>
                            <Input
                                id="semCadastro"
                                type="number"
                                inputMode="numeric"
                                min={0}
                                aria-invalid={!!errors.quantidadeSemCadastro}
                                {...form.register("quantidadeSemCadastro")}
                            />
                            <Erro>{errors.quantidadeSemCadastro?.message}</Erro>
                        </div>
                        <p className="bg-muted rounded-lg px-3 py-2.5 text-sm">
                            Total na bolsa:{" "}
                            <strong className="tabular-nums">
                                {pecas.length + semCadastro}
                            </strong>{" "}
                            peças
                        </p>
                    </div>
                </Secao>

                <Secao numero={4} titulo="Observações">
                    <Textarea
                        aria-label="Observações"
                        placeholder="Ex.: peças com defeito, combinado especial com a fornecedora…"
                        {...form.register("observacoes")}
                    />
                </Secao>
            </div>

            <div className="bg-card sticky bottom-0 flex flex-col-reverse gap-2 border-t px-6 py-4 sm:flex-row sm:justify-end">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={pending}
                >
                    Cancelar
                </Button>
                <Button type="submit" disabled={pending}>
                    {pending ? <Loader2 className="animate-spin" /> : null}
                    {bolsa ? "Salvar alterações" : "Cadastrar bolsa"}
                </Button>
            </div>
        </form>
    );
}
