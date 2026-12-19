import {
    Archive,
    CircleAlert,
    CircleCheck,
    HeartHandshake,
    Hourglass,
    type LucideIcon,
    MessageCircleDashed,
    Undo2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import type { Bolsa, BolsaStatus, SituacaoPrazo } from "@/types/api";

export interface PillMeta {
    label: string;
    icon: LucideIcon;
    /** Classes do pill (fundo claro + texto escuro, contraste AA). */
    tone: string;
    /** Cor sólida da mesma família, para barras e marcadores. */
    dot: string;
}

export const SITUACAO_META: Record<SituacaoPrazo, PillMeta> = {
    VENCIDA: {
        label: "Vencida",
        icon: CircleAlert,
        tone: "bg-danger-soft text-danger-fg ring-danger-border",
        dot: "bg-danger-solid",
    },
    VENCE_EM_BREVE: {
        label: "Vence em breve",
        icon: Hourglass,
        tone: "bg-warning-soft text-warning-fg ring-warning-border",
        dot: "bg-warning-solid",
    },
    NO_PRAZO: {
        label: "No prazo",
        icon: CircleCheck,
        tone: "bg-success-soft text-success-fg ring-success-border",
        dot: "bg-success-solid",
    },
    SEM_MENSAGEM: {
        label: "Sem mensagem",
        icon: MessageCircleDashed,
        tone: "bg-neutral-soft text-neutral-fg ring-neutral-border",
        dot: "bg-neutral-solid",
    },
};

export const STATUS_META: Record<Exclude<BolsaStatus, "ATIVA">, PillMeta> = {
    DEVOLVIDA: {
        label: "Devolvida",
        icon: Undo2,
        tone: "bg-info-soft text-info-fg ring-info-border",
        dot: "bg-info-solid",
    },
    DOADA: {
        label: "Doada",
        icon: HeartHandshake,
        tone: "bg-violet-soft text-violet-fg ring-violet-border",
        dot: "bg-violet-solid",
    },
};

const ARQUIVADA_META: PillMeta = {
    label: "Arquivada",
    icon: Archive,
    tone: "bg-card text-neutral-text ring-border-strong",
    dot: "bg-neutral-solid",
};

interface PillProps {
    meta: PillMeta;
    size?: "sm" | "md";
    className?: string;
}

export function Pill({ meta, size = "md", className }: PillProps) {
    const Icon = meta.icon;
    return (
        <span
            className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full font-medium whitespace-nowrap ring-1 ring-inset",
                size === "md" ? "h-7 px-2.5 text-xs" : "h-6 px-2 text-[11px]",
                meta.tone,
                className,
            )}
        >
            <Icon
                aria-hidden
                className={size === "md" ? "size-3.5" : "size-3"}
            />
            {meta.label}
        </span>
    );
}

export function SituacaoPill({
    situacao,
    ...rest
}: { situacao: SituacaoPrazo } & Omit<PillProps, "meta">) {
    return <Pill meta={SITUACAO_META[situacao]} {...rest} />;
}

export function StatusPill({
    status,
    ...rest
}: { status: Exclude<BolsaStatus, "ATIVA"> } & Omit<PillProps, "meta">) {
    return <Pill meta={STATUS_META[status]} {...rest} />;
}

/**
 * O que importa numa bolsa: se está ativa, a situação do prazo; se não,
 * o destino (devolvida/doada). Arquivada ganha um pill extra.
 */
export function BolsaPills({
    bolsa,
    size,
}: {
    bolsa: Pick<Bolsa, "status" | "situacaoPrazo"> & {
        arquivadaEm?: string | null;
    };
    size?: "sm" | "md";
}) {
    return (
        <span className="inline-flex flex-wrap items-center gap-1.5">
            {bolsa.status === "ATIVA" ? (
                <SituacaoPill situacao={bolsa.situacaoPrazo} size={size} />
            ) : (
                <StatusPill status={bolsa.status} size={size} />
            )}
            {bolsa.arquivadaEm ? (
                <Pill meta={ARQUIVADA_META} size={size} />
            ) : null}
        </span>
    );
}
