import { CircleAlert, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
    icon: LucideIcon;
    title: string;
    description?: ReactNode;
    action?: ReactNode;
    className?: string;
}

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                "flex flex-col items-center justify-center rounded-xl border border-dashed bg-card/60 px-6 py-12 text-center",
                className,
            )}
        >
            <span className="bg-brand-soft text-brand mb-4 flex size-12 items-center justify-center rounded-full">
                <Icon aria-hidden className="size-6" />
            </span>
            <p className="text-base font-semibold">{title}</p>
            {description ? (
                <p className="text-muted-foreground mt-1 max-w-sm text-sm">
                    {description}
                </p>
            ) : null}
            {action ? <div className="mt-5">{action}</div> : null}
        </div>
    );
}

export function ErrorState({
    error,
    onRetry,
    className,
}: {
    error: unknown;
    onRetry?: () => void;
    className?: string;
}) {
    return (
        <div
            role="alert"
            className={cn(
                "flex flex-col items-center justify-center rounded-xl border border-danger-border bg-danger-soft/60 px-6 py-10 text-center",
                className,
            )}
        >
            <CircleAlert aria-hidden className="mb-3 size-8 text-danger-text" />
            <p className="font-semibold text-danger-fg">
                Não deu para carregar
            </p>
            <p className="mt-1 max-w-sm text-sm text-danger-fg">
                {getErrorMessage(error)}
            </p>
            {onRetry ? (
                <Button variant="outline" className="mt-4" onClick={onRetry}>
                    Tentar de novo
                </Button>
            ) : null}
        </div>
    );
}
