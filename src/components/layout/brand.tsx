import { ShoppingBag } from "lucide-react";

import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
    return (
        <span className={cn("flex items-center gap-2.5", className)}>
            <span className="bg-brand flex size-9 items-center justify-center rounded-[10px] text-brand-foreground shadow-sm">
                <ShoppingBag
                    aria-hidden
                    className="size-[18px]"
                    strokeWidth={2.25}
                />
            </span>
            <span className="text-[17px] font-semibold tracking-tight">
                dev<span className="text-brand">Brecho</span>
            </span>
        </span>
    );
}
