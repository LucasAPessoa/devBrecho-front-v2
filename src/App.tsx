import { Link, Route, Routes } from "react-router-dom";

import { RequireAuth } from "@/auth/require-auth";
import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { BolsasPage } from "@/pages/bolsas/bolsas-page";
import { FornecedoraDetalhePage } from "@/pages/fornecedoras/fornecedora-detalhe-page";
import { FornecedorasPage } from "@/pages/fornecedoras/fornecedoras-page";
import { InicioPage } from "@/pages/inicio/inicio-page";
import { LoginPage } from "@/pages/login/login-page";
import { PrazosPage } from "@/pages/prazos/prazos-page";
import { SetoresPage } from "@/pages/setores/setores-page";

function NaoEncontrada() {
    return (
        <div className="py-20 text-center">
            <p className="text-brand text-sm font-semibold">404</p>
            <h1 className="mt-2 text-2xl font-semibold">
                Página não encontrada
            </h1>
            <Button asChild variant="outline" className="mt-6">
                <Link to="/">Voltar para o início</Link>
            </Button>
        </div>
    );
}

export function AppRoutes() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<RequireAuth />}>
                <Route element={<AppShell />}>
                    <Route index element={<InicioPage />} />
                    <Route path="bolsas" element={<BolsasPage />} />
                    <Route path="prazos" element={<PrazosPage />} />
                    <Route path="fornecedoras" element={<FornecedorasPage />} />
                    <Route
                        path="fornecedoras/:id"
                        element={<FornecedoraDetalhePage />}
                    />
                    <Route path="setores" element={<SetoresPage />} />
                    <Route path="*" element={<NaoEncontrada />} />
                </Route>
            </Route>
        </Routes>
    );
}
