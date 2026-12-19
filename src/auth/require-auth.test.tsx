import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { RequireAuth } from "@/auth/require-auth";
import { setToken } from "@/lib/auth-storage";
import { localizacaoAtual, renderApp } from "@/test/render";

function Rotas() {
    return (
        <Routes>
            <Route path="/login" element={<p>tela de login</p>} />
            <Route element={<RequireAuth />}>
                <Route path="/bolsas" element={<p>lista de bolsas</p>} />
            </Route>
        </Routes>
    );
}

describe("RequireAuth", () => {
    it("sem token, manda para /login guardando a rota de volta", () => {
        renderApp(<Rotas />, { rota: "/bolsas?situacao=VENCIDA" });
        expect(screen.getByText("tela de login")).toBeInTheDocument();
        expect(screen.queryByText("lista de bolsas")).not.toBeInTheDocument();
        expect(localizacaoAtual()).toBe(
            `/login?from=${encodeURIComponent("/bolsas?situacao=VENCIDA")}`,
        );
    });

    it("com token, mostra a página protegida", () => {
        setToken("jwt-de-teste");
        renderApp(<Rotas />, { rota: "/bolsas" });
        expect(screen.getByText("lista de bolsas")).toBeInTheDocument();
    });
});
