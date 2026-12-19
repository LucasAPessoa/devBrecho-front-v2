import {
    CircleCheckIcon,
    InfoIcon,
    Loader2Icon,
    OctagonXIcon,
    TriangleAlertIcon,
} from "lucide-react";
import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";

import { useTheme } from "@/theme/theme-provider";

/**
 * Toaster global: montado uma vez no App, vale para todas as telas. As cores
 * (inclusive richColors) vêm dos tokens, então seguem o tema claro/escuro.
 */
const Toaster = (props: ToasterProps) => {
    const { resolved } = useTheme();
    return (
        <Sonner
            theme={resolved}
            richColors
            closeButton
            className="toaster group"
            icons={{
                success: <CircleCheckIcon className="size-4" />,
                info: <InfoIcon className="size-4" />,
                warning: <TriangleAlertIcon className="size-4" />,
                error: <OctagonXIcon className="size-4" />,
                loading: <Loader2Icon className="size-4 animate-spin" />,
            }}
            style={
                {
                    "--normal-bg": "var(--popover)",
                    "--normal-text": "var(--popover-foreground)",
                    "--normal-border": "var(--border)",
                    "--border-radius": "var(--radius)",
                    "--success-bg": "var(--success-soft)",
                    "--success-border": "var(--success-border)",
                    "--success-text": "var(--success-fg)",
                    "--error-bg": "var(--danger-soft)",
                    "--error-border": "var(--danger-border)",
                    "--error-text": "var(--danger-fg)",
                    "--warning-bg": "var(--warning-soft)",
                    "--warning-border": "var(--warning-border)",
                    "--warning-text": "var(--warning-fg)",
                    "--info-bg": "var(--info-soft)",
                    "--info-border": "var(--info-border)",
                    "--info-text": "var(--info-fg)",
                } as CSSProperties
            }
            {...props}
        />
    );
};

export { Toaster };
