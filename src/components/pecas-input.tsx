import { X } from "lucide-react";
import { type KeyboardEvent, useId, useState } from "react";

import { cn } from "@/lib/utils";

interface PecasInputProps {
    value: string[];
    onChange: (value: string[]) => void;
    id?: string;
    invalid?: boolean;
}

function separar(texto: string): string[] {
    return texto
        .split(/[\s,;]+/)
        .map((c) => c.trim().toUpperCase())
        .filter(Boolean);
}

/**
 * Códigos de peça como chips: Enter, vírgula ou espaço adicionam; colar uma
 * lista adiciona todos; Backspace no campo vazio remove o último.
 */
export function PecasInput({ value, onChange, id, invalid }: PecasInputProps) {
    const [texto, setTexto] = useState("");
    const hintId = useId();

    const adicionar = (codigos: string[]) => {
        const novos = codigos.filter((c) => !value.includes(c));
        const unicos = [...new Set(novos)];
        if (unicos.length) onChange([...value, ...unicos]);
        setTexto("");
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === "Enter" || event.key === "," || event.key === " ") {
            event.preventDefault();
            if (texto.trim()) adicionar(separar(texto));
        } else if (event.key === "Backspace" && !texto && value.length) {
            onChange(value.slice(0, -1));
        }
    };

    return (
        <div>
            <div
                className={cn(
                    "border-input focus-within:border-ring focus-within:ring-ring/40 flex min-h-11 flex-wrap items-center gap-1.5 rounded-lg border bg-card px-2 py-1.5 focus-within:ring-[3px]",
                    invalid && "border-destructive",
                )}
            >
                {value.map((codigo) => (
                    <span
                        key={codigo}
                        className="bg-secondary inline-flex h-7 items-center gap-1 rounded-md pr-1 pl-2 font-mono text-xs font-medium"
                    >
                        {codigo}
                        <button
                            type="button"
                            onClick={() =>
                                onChange(value.filter((c) => c !== codigo))
                            }
                            className="text-muted-foreground hover:bg-background hover:text-foreground rounded p-0.5"
                            aria-label={`Remover peça ${codigo}`}
                        >
                            <X className="size-3.5" />
                        </button>
                    </span>
                ))}
                <input
                    id={id}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    onKeyDown={onKeyDown}
                    onBlur={() => texto.trim() && adicionar(separar(texto))}
                    onPaste={(e) => {
                        const colado = e.clipboardData.getData("text");
                        if (/[\s,;]/.test(colado.trim())) {
                            e.preventDefault();
                            adicionar(separar(colado));
                        }
                    }}
                    aria-describedby={hintId}
                    placeholder={
                        value.length
                            ? "Mais um código…"
                            : "Digite o código e tecle Enter"
                    }
                    className="placeholder:text-muted-foreground h-7 min-w-40 flex-1 bg-transparent px-1 text-base outline-none md:text-sm"
                />
            </div>
            <p id={hintId} className="text-muted-foreground mt-1.5 text-xs">
                Enter, vírgula ou espaço adicionam. Dá para colar uma lista
                inteira.
            </p>
        </div>
    );
}
