import { formatDataCurta, formatPrazoRelativo } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Bolsa } from "@/types/api";

const TONE: Record<Bolsa["situacaoPrazo"], string> = {
    VENCIDA: "text-danger-text",
    VENCE_EM_BREVE: "text-warning-text",
    NO_PRAZO: "text-foreground",
    SEM_MENSAGEM: "text-muted-foreground",
};

/** "vence em 3 dias" em destaque + a data do prazo embaixo. */
export function PrazoInfo({
    bolsa,
    className,
}: {
    bolsa: Pick<Bolsa, "prazo" | "diasParaPrazo" | "situacaoPrazo" | "status">;
    className?: string;
}) {
    const ativa = bolsa.status === "ATIVA";
    return (
        <span className={cn("flex flex-col leading-tight", className)}>
            <span
                className={cn(
                    "text-sm font-medium tabular-nums",
                    ativa ? TONE[bolsa.situacaoPrazo] : "text-muted-foreground",
                )}
            >
                {bolsa.prazo
                    ? formatPrazoRelativo(bolsa.diasParaPrazo)
                    : "Sem mensagem"}
            </span>
            <span className="text-muted-foreground text-xs tabular-nums">
                {bolsa.prazo
                    ? `prazo ${formatDataCurta(bolsa.prazo)}`
                    : "prazo não começou"}
            </span>
        </span>
    );
}
