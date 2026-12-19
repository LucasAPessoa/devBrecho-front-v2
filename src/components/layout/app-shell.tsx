import {
    CalendarClock,
    Layers,
    LayoutDashboard,
    LogOut,
    type LucideIcon,
    ShoppingBag,
    Users,
} from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "@/auth/auth-context";
import { BrandMark } from "@/components/layout/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useDashboard, useMe } from "@/hooks/queries";
import { cn } from "@/lib/utils";

interface NavItem {
    to: string;
    label: string;
    short: string;
    icon: LucideIcon;
    end?: boolean;
}

const NAV: NavItem[] = [
    {
        to: "/",
        label: "Início",
        short: "Início",
        icon: LayoutDashboard,
        end: true,
    },
    { to: "/bolsas", label: "Bolsas", short: "Bolsas", icon: ShoppingBag },
    { to: "/prazos", label: "Prazos", short: "Prazos", icon: CalendarClock },
    {
        to: "/fornecedoras",
        label: "Fornecedoras",
        short: "Fornecedoras",
        icon: Users,
    },
    { to: "/setores", label: "Setores", short: "Setores", icon: Layers },
];

function iniciais(nome?: string) {
    if (!nome) return "?";
    const partes = nome.trim().split(/\s+/);
    return (
        (partes[0]?.[0] ?? "") +
        (partes.length > 1 ? (partes.at(-1)?.[0] ?? "") : "")
    ).toUpperCase();
}

function Avatar({ nome }: { nome?: string }) {
    return (
        <span className="bg-brand-soft text-brand flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {iniciais(nome)}
        </span>
    );
}

/** Contador de vencidas ao lado de "Prazos": o que precisa de ação já no menu. */
function useVencidas() {
    const { data } = useDashboard();
    return data?.vencidas ?? 0;
}

export function AppShell() {
    const { logout } = useAuth();
    const { data: user } = useMe();
    const vencidas = useVencidas();

    return (
        <div className="min-h-dvh">
            {/* Sidebar (desktop) */}
            <aside className="bg-sidebar fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r lg:flex">
                <div className="flex h-16 items-center px-5">
                    <BrandMark />
                </div>
                <nav
                    aria-label="Principal"
                    className="flex-1 space-y-1 px-3 py-4"
                >
                    {NAV.map((item) => (
                        <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.end}
                            className={({ isActive }) =>
                                cn(
                                    "group flex h-10 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors",
                                    isActive
                                        ? "bg-brand-soft text-brand"
                                        : "text-neutral-text hover:bg-accent hover:text-foreground",
                                )
                            }
                        >
                            <item.icon aria-hidden className="size-[18px]" />
                            <span className="flex-1">{item.label}</span>
                            {item.to === "/prazos" && vencidas > 0 ? (
                                <span
                                    className="rounded-full bg-danger-solid px-2 py-0.5 text-[11px] font-semibold text-danger-solid-foreground tabular-nums"
                                    title={`${vencidas} vencidas`}
                                >
                                    {vencidas}
                                </span>
                            ) : null}
                        </NavLink>
                    ))}
                </nav>
                <div className="border-t p-3">
                    <ThemeToggle className="mb-2" />
                    <div className="flex items-center gap-3 rounded-lg px-2 py-2">
                        <Avatar nome={user?.nome} />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">
                                {user?.nome ?? "…"}
                            </p>
                            <p className="text-muted-foreground truncate text-xs">
                                {user?.email ?? ""}
                            </p>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={logout}
                            aria-label="Sair"
                            title="Sair"
                        >
                            <LogOut />
                        </Button>
                    </div>
                </div>
            </aside>

            {/* Topo (mobile) */}
            <header className="bg-background/90 sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 backdrop-blur lg:hidden">
                <BrandMark />
                <Popover>
                    <PopoverTrigger asChild>
                        <button
                            type="button"
                            aria-label="Conta"
                            className="rounded-full"
                        >
                            <Avatar nome={user?.nome} />
                        </button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-64 p-3">
                        <p className="truncate text-sm font-medium">
                            {user?.nome}
                        </p>
                        <p className="text-muted-foreground mb-3 truncate text-xs">
                            {user?.email}
                        </p>
                        <ThemeToggle className="mb-3" />
                        <Button
                            variant="outline"
                            className="w-full"
                            onClick={logout}
                        >
                            <LogOut /> Sair
                        </Button>
                    </PopoverContent>
                </Popover>
            </header>

            <main className="pb-24 lg:pb-0 lg:pl-64">
                <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
                    <Outlet />
                </div>
            </main>

            {/* Menu inferior (mobile) */}
            <nav
                aria-label="Principal"
                className="bg-card/95 fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
            >
                {NAV.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        className={({ isActive }) =>
                            cn(
                                "relative flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                                isActive
                                    ? "text-brand"
                                    : "text-muted-foreground",
                            )
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <span
                                    className={cn(
                                        "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                                        isActive && "bg-brand-soft",
                                    )}
                                >
                                    <item.icon aria-hidden className="size-5" />
                                </span>
                                <span className="max-w-full truncate px-0.5">
                                    {item.short}
                                </span>
                                {item.to === "/prazos" && vencidas > 0 ? (
                                    <span className="absolute top-1.5 left-1/2 ml-3 min-w-4 rounded-full bg-danger-solid px-1 text-center text-[10px] leading-4 font-semibold text-danger-solid-foreground">
                                        {vencidas}
                                    </span>
                                ) : null}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
