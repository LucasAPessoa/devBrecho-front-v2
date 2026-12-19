import { screen } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { setToken } from "@/lib/auth-storage";
import { InicioPage } from "@/pages/inicio/inicio-page";
import { mockApi } from "@/test/mock-api";
import { renderApp } from "@/test/render";

describe("Início", () => {
    it("com muitos setores mostra só os 8 maiores com bolsas e resume o resto", async () => {
        setToken("jwt");
        const porSetor = Array.from({ length: 14 }, (_, i) => ({
            setorId: i + 1,
            nome: `Setor ${i + 1}`,
            // Setores 13 e 14 sem bolsas: não entram na lista nem na contagem.
            bolsas: i < 12 ? 20 - i : 0,
            pecas: 10,
        }));
        mockApi({
            "GET /dashboard": {
                data: {
                    bolsasAtivas: 30,
                    pecasEmBolsasAtivas: 90,
                    vencidas: 1,
                    vencemEmBreve: 0,
                    semMensagem: 2,
                    porSetor,
                },
            },
        });
        renderApp(
            <Routes>
                <Route path="/" element={<InicioPage />} />
            </Routes>,
        );

        expect(await screen.findByText("Setor 1")).toBeInTheDocument();
        expect(screen.getByText("Setor 8")).toBeInTheDocument();
        expect(screen.queryByText("Setor 9")).not.toBeInTheDocument();
        expect(screen.queryByText("Setor 13")).not.toBeInTheDocument();
        expect(
            screen.getByRole("link", { name: "e mais 4 setores com bolsas" }),
        ).toHaveAttribute("href", "/setores");
    });
});
