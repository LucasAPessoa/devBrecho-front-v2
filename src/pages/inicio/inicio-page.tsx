import { ArrowRight, Plus, Shirt, ShoppingBag } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { PageHeader } from "@/components/page-header";
import { ErrorState } from "@/components/states";
import { SITUACAO_META } from "@/components/status-pill";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDashboard, useMe } from "@/hooks/queries";
import { cn } from "@/lib/utils";
import type { Dashboard, SituacaoPrazo } from "@/types/api";

const ATENCAO: {
    situacao: SituacaoPrazo;
    campo: keyof Pick<Dashboard, "vencidas" | "vencemEmBreve" | "semMensagem">;
    titulo: string;
    texto: (n: number) => string;
    card: string;
    numero: string;
}[] = [
    {
        situacao: "VENCIDA",
        campo: "vencidas",
        titulo: "Vencidas",
        texto: (n) =>
            n === 0
                ? "Nenhuma bolsa passou do prazo."
                : "Já passaram do prazo de 15 dias.",
        card: "border-danger-border bg-danger-soft/70 hover:border-danger-border-strong",
        numero: "text-danger-text",
    },
    {
        situacao: "VENCE_EM_BREVE",
        campo: "vencemEmBreve",
        titulo: "Vencem em breve",
        texto: () => "Prazo acaba em 3 dias ou menos.",
        card: "border-warning-border bg-warning-soft/70 hover:border-warning-border-strong",
        numero: "text-warning-text",
    },
    {
        situacao: "SEM_MENSAGEM",
        campo: "semMensagem",
        titulo: "Sem mensagem",
        texto: () => "A fornecedora ainda não foi avisada.",
        card: "border-neutral-border bg-card hover:border-border-strong",
        numero: "text-foreground",
    },
];

function saudacao() {
    const h = new Date().getHours();
    if (h < 12) return "Bom dia";
    if (h < 18) return "Boa tarde";
    return "Boa noite";
}

function Painel({
    title,
    children,
    action,
}: {
    title: string;
    children: ReactNode;
    action?: ReactNode;
}) {
    return (
        <section className="bg-card flex flex-col rounded-xl border p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

export function InicioPage() {
    const { data: user } = useMe();
    const { data, isPending, isError, error, refetch } = useDashboard();
    const primeiroNome = user?.nome.split(" ")[0];

    return (
        <>
            <PageHeader
                title={
                    primeiroNome ? `${saudacao()}, ${primeiroNome}` : saudacao()
                }
                description="O que precisa de ação hoje nas bolsas em consignação."
                actions={
                    <Button asChild>
                        <Link to="/bolsas?nova=1">
                            <Plus /> Nova bolsa
                        </Link>
                    </Button>
                }
            />

            {isError ? (
                <ErrorState error={error} onRetry={() => refetch()} />
            ) : (
                <div className="space-y-8">
                    <section aria-labelledby="atencao">
                        <h2
                            id="atencao"
                            className="text-muted-foreground mb-3 text-xs font-semibold tracking-wider uppercase"
                        >
                            Precisa de atenção
                        </h2>
                        <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                            {ATENCAO.map((item) => {
                                const meta = SITUACAO_META[item.situacao];
                                const Icon = meta.icon;
                                const valor = data?.[item.campo];
                                // Zerado não é alarme: card neutro.
                                const calmo = valor === 0;
                                return (
                                    <Link
                                        key={item.situacao}
                                        to={`/bolsas?situacao=${item.situacao}`}
                                        className={cn(
                                            "group flex flex-col rounded-xl border p-4 shadow-xs transition-colors sm:p-5",
                                            calmo
                                                ? "border-border bg-card hover:border-border-strong"
                                                : item.card,
                                        )}
                                    >
                                        <span className="flex items-center justify-between">
                                            <span
                                                className={cn(
                                                    "inline-flex items-center gap-2 text-sm font-semibold",
                                                    calmo
                                                        ? "text-muted-foreground"
                                                        : item.numero,
                                                )}
                                            >
                                                <Icon
                                                    aria-hidden
                                                    className="size-4"
                                                />
                                                {item.titulo}
                                            </span>
                                            <ArrowRight
                                                aria-hidden
                                                className="text-muted-foreground size-4 transition-transform group-hover:translate-x-0.5"
                                            />
                                        </span>
                                        {isPending ? (
                                            <Skeleton className="mt-3 h-11 w-16" />
                                        ) : (
                                            <span
                                                className={cn(
                                                    "mt-1 text-4xl font-semibold sm:mt-2 sm:text-5xl tracking-tight tabular-nums",
                                                    calmo
                                                        ? "text-muted-foreground"
                                                        : item.numero,
                                                )}
                                            >
                                                {valor}
                                            </span>
                                        )}
                                        <span className="text-muted-foreground mt-1 text-sm">
                                            {item.texto(valor ?? 0)}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>

                    <div className="grid gap-4 lg:grid-cols-[1fr_1.6fr] lg:items-start">
                        <Painel title="Em consignação agora">
                            <div className="grid flex-1 grid-cols-2 gap-3">
                                <Resumo
                                    icon={ShoppingBag}
                                    label="Bolsas ativas"
                                    valor={data?.bolsasAtivas}
                                    loading={isPending}
                                    to="/bolsas"
                                />
                                <Resumo
                                    icon={Shirt}
                                    label="Peças nas bolsas"
                                    valor={data?.pecasEmBolsasAtivas}
                                    loading={isPending}
                                />
                            </div>
                        </Painel>

                        <Painel
                            title="Bolsas ativas por setor"
                            action={
                                <Link
                                    to="/setores"
                                    className="text-brand text-sm font-medium hover:underline"
                                >
                                    Ver setores
                                </Link>
                            }
                        >
                            <BarrasPorSetor
                                porSetor={data?.porSetor}
                                loading={isPending}
                            />
                        </Painel>
                    </div>
                </div>
            )}
        </>
    );
}

function Resumo({
    icon: Icon,
    label,
    valor,
    loading,
    to,
}: {
    icon: typeof ShoppingBag;
    label: string;
    valor?: number;
    loading: boolean;
    to?: string;
}) {
    const conteudo = (
        <>
            <Icon aria-hidden className="text-brand size-5" />
            {loading ? (
                <Skeleton className="mt-3 h-9 w-14" />
            ) : (
                <p className="mt-2 text-3xl font-semibold tabular-nums">
                    {valor}
                </p>
            )}
            <p className="text-muted-foreground text-sm">{label}</p>
        </>
    );
    const cls = "bg-background flex flex-col justify-end rounded-lg border p-4";
    return to ? (
        <Link to={to} className={cn(cls, "hover:border-border-strong")}>
            {conteudo}
        </Link>
    ) : (
        <div className={cls}>{conteudo}</div>
    );
}

const MAX_SETORES = 8;

function BarrasPorSetor({
    porSetor,
    loading,
}: {
    porSetor?: Dashboard["porSetor"];
    loading: boolean;
}) {
    if (loading) {
        return (
            <div className="space-y-4">
                {[0, 1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                ))}
            </div>
        );
    }
    const comBolsas = [...(porSetor ?? [])]
        .filter((l) => l.bolsas > 0)
        .sort((a, b) => b.bolsas - a.bolsas);
    // Com muitos setores a lista vira um paredão: mostra os maiores e resume o resto.
    const linhas = comBolsas.slice(0, MAX_SETORES);
    const restantes = comBolsas.length - linhas.length;
    if ((porSetor ?? []).length === 0) {
        return (
            <p className="text-muted-foreground text-sm">
                Nenhum setor cadastrado ainda.
            </p>
        );
    }
    if (linhas.length === 0) {
        return (
            <p className="text-muted-foreground text-sm">
                Nenhuma bolsa em andamento nos setores.
            </p>
        );
    }
    const max = Math.max(1, ...linhas.map((l) => l.bolsas));
    return (
        <>
            <ul className="space-y-3.5">
                {linhas.map((linha) => (
                    <li key={linha.setorId}>
                        <Link
                            to={`/bolsas?setorId=${linha.setorId}`}
                            className="group block"
                        >
                            <span className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                                <span className="truncate font-medium group-hover:underline">
                                    {linha.nome}
                                </span>
                                <span className="text-muted-foreground shrink-0 tabular-nums">
                                    <strong className="text-foreground font-semibold">
                                        {linha.bolsas}
                                    </strong>{" "}
                                    {linha.bolsas === 1 ? "bolsa" : "bolsas"} ·{" "}
                                    {linha.pecas} peças
                                </span>
                            </span>
                            <span className="bg-muted block h-2.5 overflow-hidden rounded-full">
                                <span
                                    className="bg-brand block h-full rounded-full"
                                    style={{
                                        width: `${(linha.bolsas / max) * 100}%`,
                                    }}
                                />
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            {restantes > 0 && (
                <Link
                    to="/setores"
                    className="text-muted-foreground hover:text-foreground mt-4 block text-sm hover:underline"
                >
                    e mais {restantes} {restantes === 1 ? "setor" : "setores"}{" "}
                    com bolsas
                </Link>
            )}
        </>
    );
}
