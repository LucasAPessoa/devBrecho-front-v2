import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { setToken } from "@/lib/auth-storage";
import { SetoresPage } from "@/pages/setores/setores-page";
import { mockApi } from "@/test/mock-api";
import { renderApp } from "@/test/render";
import type { SetorComContagem } from "@/types/api";

const setores: SetorComContagem[] = [
    { id: 1, nome: "Arara A", ativo: true, bolsasAtivas: 2 },
    { id: 2, nome: "Vitrine", ativo: true, bolsasAtivas: 0 },
    { id: 3, nome: "Depósito velho", ativo: false, bolsasAtivas: 1 },
];

function renderSetores() {
    setToken("jwt");
    const chamadas = mockApi({
        "GET /setores": { data: setores },
        "PATCH /setores/2/ativo": {
            data: { id: 2, nome: "Vitrine", ativo: false },
        },
        "PATCH /setores/3/ativo": {
            data: { id: 3, nome: "Depósito velho", ativo: true },
        },
    });
    renderApp(
        <Routes>
            <Route path="/" element={<SetoresPage />} />
        </Routes>,
    );
    return chamadas;
}

describe("Setores", () => {
    it("mostra os desativados numa seção separada", async () => {
        renderSetores();
        const secao = await screen.findByRole("region", {
            name: /Desativados · 1/,
        });
        expect(within(secao).getByText("Depósito velho")).toBeInTheDocument();
        expect(within(secao).queryByText("Arara A")).not.toBeInTheDocument();
        expect(
            within(secao).getByRole("button", {
                name: "Reativar Depósito velho",
            }),
        ).toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: "Desativar Depósito velho" }),
        ).not.toBeInTheDocument();
    });

    it("desativar pede confirmação antes de chamar a API", async () => {
        const chamadas = renderSetores();
        const user = userEvent.setup();
        await user.click(
            await screen.findByRole("button", { name: "Desativar Vitrine" }),
        );
        const patches = () => chamadas.filter((c) => c.method === "patch");
        expect(patches()).toHaveLength(0);

        const dialogo = await screen.findByRole("alertdialog");
        await user.click(
            within(dialogo).getByRole("button", { name: "Desativar setor" }),
        );
        expect(patches()).toHaveLength(1);
        expect(patches()[0]?.url).toBe("/setores/2/ativo");
        expect(JSON.parse(patches()[0]?.data as string)).toEqual({
            ativo: false,
        });
    });

    it("reativar chama a API direto", async () => {
        const chamadas = renderSetores();
        const user = userEvent.setup();
        await user.click(
            await screen.findByRole("button", {
                name: "Reativar Depósito velho",
            }),
        );
        const patch = chamadas.find((c) => c.method === "patch");
        expect(patch?.url).toBe("/setores/3/ativo");
        expect(JSON.parse(patch?.data as string)).toEqual({ ativo: true });
    });
});
