import { cn } from "@/lib/utils";

/**
 * Linha de chips de filtro com contagem (Bolsas e Prazos). No mobile rola na
 * horizontal; do sm para cima quebra linha.
 */
export function ChipsFiltro<T extends string>({
    chips,
    ativo,
    contagem,
    carregando = false,
    dot,
    onChange,
    legenda = "Filtrar por situação",
}: {
    chips: { chip: T; label: string }[];
    ativo: T;
    contagem: Record<T, number>;
    carregando?: boolean;
    /** Classe da bolinha colorida do chip, ou null para nenhuma. */
    dot: (chip: T) => string | null;
    onChange: (chip: T) => void;
    legenda?: string;
}) {
    return (
        <fieldset className="-mx-4 m-0 flex min-w-0 gap-2 overflow-x-auto border-0 px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-1.5 sm:px-0">
            <legend className="sr-only">{legenda}</legend>
            {chips.map(({ chip: c, label }) => {
                const selecionado = ativo === c;
                const cor = dot(c);
                return (
                    <button
                        key={c}
                        type="button"
                        aria-pressed={selecionado}
                        onClick={() => onChange(c)}
                        className={cn(
                            "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition-colors",
                            selecionado
                                ? "border-foreground bg-foreground text-background"
                                : "bg-card hover:border-border-strong",
                        )}
                    >
                        {cor ? (
                            <span
                                aria-hidden
                                className={cn("size-2 rounded-full", cor)}
                            />
                        ) : null}
                        {label}
                        <span
                            className={cn(
                                "rounded-full px-1.5 text-xs tabular-nums",
                                selecionado
                                    ? "bg-background/20"
                                    : "bg-muted text-muted-foreground",
                            )}
                        >
                            {carregando ? "–" : contagem[c]}
                        </span>
                    </button>
                );
            })}
        </fieldset>
    );
}
