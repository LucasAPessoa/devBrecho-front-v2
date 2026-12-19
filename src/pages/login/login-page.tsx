import { zodResolver } from "@hookform/resolvers/zod";
import { CircleAlert, Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";

import { useAuth } from "@/auth/auth-context";
import { BrandMark } from "@/components/layout/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getErrorMessage } from "@/lib/api";
import { safeRedirect } from "@/lib/auth-storage";

const schema = z.object({
    email: z
        .string()
        .trim()
        .min(1, "Informe o e-mail")
        .email("E-mail inválido"),
    senha: z.string().min(1, "Informe a senha"),
});
type Values = z.infer<typeof schema>;

export function LoginPage() {
    const { token, login } = useAuth();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const destino = safeRedirect(params.get("from"));
    const [erro, setErro] = useState<string | null>(null);

    const form = useForm<Values>({
        resolver: zodResolver(schema),
        defaultValues: { email: "", senha: "" },
    });
    const { errors, isSubmitting } = form.formState;

    if (token) return <Navigate to={destino} replace />;

    const onSubmit = async (values: Values) => {
        setErro(null);
        try {
            await login(values);
            navigate(destino, { replace: true });
        } catch (error) {
            setErro(getErrorMessage(error));
        }
    };

    return (
        <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
            <section className="bg-brand-panel text-brand-panel-foreground relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
                <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-[10px] bg-brand-panel-foreground/15 font-semibold">
                        dB
                    </span>
                    <span className="text-lg font-semibold">devBrecho</span>
                </div>
                <div className="max-w-md">
                    <p className="text-4xl leading-tight font-semibold tracking-tight text-balance">
                        Cada bolsa no lugar, cada prazo à vista.
                    </p>
                    <p className="mt-4 text-base text-brand-panel-foreground/85">
                        Controle das bolsas em consignação: o que venceu, o que
                        vence logo e o que está tranquilo, em uma olhada.
                    </p>
                </div>
                <p className="text-sm text-brand-panel-foreground/70">
                    Uso interno da equipe do brechó.
                </p>
                <div
                    aria-hidden
                    className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full border-[48px] border-brand-panel-foreground/10"
                />
            </section>

            <section className="flex items-center justify-center px-5 py-10 sm:px-10">
                <div className="w-full max-w-sm">
                    <BrandMark className="mb-10 lg:hidden" />
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Entrar
                    </h1>
                    <p className="text-muted-foreground mt-1 text-sm">
                        Use o e-mail e a senha da sua conta da equipe.
                    </p>

                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        noValidate
                        className="mt-8 space-y-5"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="email">E-mail</Label>
                            <Input
                                id="email"
                                type="email"
                                autoComplete="email"
                                inputMode="email"
                                placeholder="voce@brecho.com.br"
                                aria-invalid={!!errors.email}
                                {...form.register("email")}
                            />
                            {errors.email ? (
                                <p className="text-sm text-danger-text">
                                    {errors.email.message}
                                </p>
                            ) : null}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="senha">Senha</Label>
                            <Input
                                id="senha"
                                type="password"
                                autoComplete="current-password"
                                aria-invalid={!!errors.senha}
                                {...form.register("senha")}
                            />
                            {errors.senha ? (
                                <p className="text-sm text-danger-text">
                                    {errors.senha.message}
                                </p>
                            ) : null}
                        </div>

                        {erro ? (
                            <div
                                role="alert"
                                className="flex items-start gap-2 rounded-lg border border-danger-border bg-danger-soft px-3 py-2.5 text-sm text-danger-fg"
                            >
                                <CircleAlert
                                    aria-hidden
                                    className="mt-0.5 size-4 shrink-0"
                                />
                                {erro}
                            </div>
                        ) : null}

                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <Loader2 className="animate-spin" />
                            ) : null}
                            {isSubmitting ? "Entrando…" : "Entrar"}
                        </Button>
                    </form>
                </div>
            </section>
        </div>
    );
}
