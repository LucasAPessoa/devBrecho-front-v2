import type { ReactNode } from "react";

interface PageHeaderProps {
    title: string;
    description?: ReactNode;
    actions?: ReactNode;
    eyebrow?: ReactNode;
}

export function PageHeader({
    title,
    description,
    actions,
    eyebrow,
}: PageHeaderProps) {
    return (
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                {eyebrow ? <div className="mb-2">{eyebrow}</div> : null}
                <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-[28px]">
                    {title}
                </h1>
                {description ? (
                    <p className="text-muted-foreground mt-1 text-sm sm:text-[15px]">
                        {description}
                    </p>
                ) : null}
            </div>
            {actions ? (
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {actions}
                </div>
            ) : null}
        </header>
    );
}
