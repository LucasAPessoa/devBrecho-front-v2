import { type LucideIcon, Monitor, Moon, Sun } from "lucide-react";

import type { ThemePref } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useTheme } from "@/theme/theme-provider";

const OPCOES: { pref: ThemePref; label: string; icon: LucideIcon }[] = [
    { pref: "system", label: "Sistema", icon: Monitor },
    { pref: "light", label: "Claro", icon: Sun },
    { pref: "dark", label: "Escuro", icon: Moon },
];

/** Seletor de tema em três segmentos: Sistema, Claro e Escuro. */
export function ThemeToggle({ className }: { className?: string }) {
    const { pref, setPref } = useTheme();
    return (
        <fieldset
            className={cn(
                "bg-muted m-0 grid min-w-0 grid-cols-3 gap-0.5 rounded-lg border-0 p-0.5",
                className,
            )}
        >
            <legend className="sr-only">Tema</legend>
            {OPCOES.map(({ pref: opcao, label, icon: Icon }) => {
                const ativo = pref === opcao;
                return (
                    <button
                        key={opcao}
                        type="button"
                        aria-pressed={ativo}
                        onClick={() => setPref(opcao)}
                        className={cn(
                            "inline-flex h-8 items-center justify-center gap-1.5 rounded-md text-xs font-medium transition-colors",
                            ativo
                                ? "bg-card text-foreground shadow-xs"
                                : "text-muted-foreground hover:text-foreground",
                        )}
                    >
                        <Icon aria-hidden className="size-3.5" />
                        {label}
                    </button>
                );
            })}
        </fieldset>
    );
}
