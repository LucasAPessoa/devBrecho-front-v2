import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";

import {
    Command,
    CommandEmpty,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { FornecedoraListItem } from "@/types/api";

interface Props {
    id?: string;
    fornecedoras: FornecedoraListItem[];
    value: number | undefined;
    onChange: (id: number) => void;
    /** Bolsa em edição: a própria fornecedora não conta como "ocupada". */
    bolsaAtualId?: number;
    invalid?: boolean;
    loading?: boolean;
}

export function FornecedoraCombobox({
    id,
    fornecedoras,
    value,
    onChange,
    bolsaAtualId,
    invalid,
    loading,
}: Props) {
    const [open, setOpen] = useState(false);
    const selecionada = fornecedoras.find((f) => f.id === value);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    id={id}
                    type="button"
                    role="combobox"
                    aria-expanded={open}
                    aria-invalid={invalid}
                    className={cn(
                        "border-input focus-visible:border-ring focus-visible:ring-ring/40 flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 text-left text-sm outline-none focus-visible:ring-[3px]",
                        invalid && "border-destructive",
                    )}
                >
                    {selecionada ? (
                        <span className="truncate">
                            <span className="font-medium">
                                {selecionada.nome}
                            </span>{" "}
                            <span className="text-muted-foreground">
                                · {selecionada.codigo}
                            </span>
                        </span>
                    ) : (
                        <span className="text-muted-foreground">
                            {loading ? "Carregando…" : "Escolha a fornecedora"}
                        </span>
                    )}
                    <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                className="w-(--radix-popover-trigger-width) p-0"
                align="start"
            >
                <Command>
                    <CommandInput placeholder="Buscar por nome ou código…" />
                    <CommandList>
                        <CommandEmpty>
                            Nenhuma fornecedora encontrada.
                        </CommandEmpty>
                        {fornecedoras.map((f) => {
                            const ocupada =
                                f.bolsaAtiva !== null &&
                                f.bolsaAtiva.id !== bolsaAtualId;
                            return (
                                <CommandItem
                                    key={f.id}
                                    value={`${f.codigo} ${f.nome}`}
                                    disabled={ocupada}
                                    onSelect={() => {
                                        onChange(f.id);
                                        setOpen(false);
                                    }}
                                    className="gap-2 data-[disabled=true]:opacity-50"
                                >
                                    <Check
                                        className={cn(
                                            "size-4",
                                            f.id === value
                                                ? "opacity-100"
                                                : "opacity-0",
                                        )}
                                    />
                                    <span className="flex-1 truncate">
                                        {f.nome}{" "}
                                        <span className="text-muted-foreground">
                                            · {f.codigo}
                                        </span>
                                    </span>
                                    {ocupada ? (
                                        <span className="text-muted-foreground text-xs">
                                            já tem bolsa ativa
                                        </span>
                                    ) : null}
                                </CommandItem>
                            );
                        })}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
