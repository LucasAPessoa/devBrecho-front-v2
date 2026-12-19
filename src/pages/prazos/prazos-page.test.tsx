import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { setToken } from "@/lib/auth-storage";
import { PrazosPage } from "@/pages/prazos/prazos-page";
import { bolsas } from "@/test/fixtures";
import { mockApi } from "@/test/mock-api";
import { localizacaoAtual, renderApp } from "@/test/render";
import type { Bolsa } from "@/types/api";

const [vencida, breve, noPrazo, semMensagem] = bolsas as Bolsa[];

function renderPrazos(rota = "/prazos") {
    setToken("jwt");
    mockApi({
        "GET /prazos": {
            data: {
                // Ordem das listas diferente da ordem das datas, de propósito.
                vencidas: [vencida],
                venceEmBreve: [breve],
                noPrazo: [noPrazo],
                semMensagem: [semMensagem],
            },
        },
        "GET /bolsas/1": { data: vencida },
    });
    renderApp(
        <Routes>
            <Route path="/prazos" element={<PrazosPage />} />
        </Routes>,
        { rota },
    );
}

function grupos() {
    return screen.getAllByRole("region");
}

function chip(nome: RegExp) {
    return screen.getByRole("button", { name: nome });
}

describe("Prazos", () => {
    it("agrupa por data: vencidas no topo, sem mensagem no fim", async () => {
        renderPrazos();
        await screen.findAllByRole("table");

        const titulos = grupos().map(
            (g) => within(g).getByRole("heading").textContent,
        );
        expect(titulos).toHaveLength(4);
        expect(titulos.at(-1)).toBe("Sem mensagem");

        const primeiro = grupos()[0] as HTMLElement;
        expect(within(primeiro).getByText("venceu há 4 dias")).toBeVisible();
        expect(within(primeiro).getByText("1 bolsa")).toBeInTheDocument();
        const linhas = within(within(primeiro).getByRole("table")).getAllByRole(
            "row",
        );
        expect(
            within(linhas[1] as HTMLElement).getByText("Maria Aparecida Souza"),
        ).toBeInTheDocument();
        expect(
            within(linhas[1] as HTMLElement).getByText("F012"),
        ).toBeVisible();
        expect(
            within(linhas[1] as HTMLElement).getByRole("button", {
                name: /como devolvida/,
            }),
        ).toBeInTheDocument();
    });

    it("chips filtram e mostram a contagem", async () => {
        renderPrazos();
        await screen.findAllByRole("table");
        expect(chip(/^Todas/)).toHaveTextContent("4");
        expect(chip(/^Vencidas/)).toHaveTextContent("1");

        const user = userEvent.setup();
        await user.click(chip(/^Vencem em breve/));
        expect(grupos()).toHaveLength(1);
        expect(
            within(grupos()[0] as HTMLElement).getAllByText("Joana Ribeiro")
                .length,
        ).toBeGreaterThan(0);
        expect(localizacaoAtual()).toContain("situacao=VENCE_EM_BREVE");
    });

    it("busca por fornecedora, código ou peça e mostra vazio útil", async () => {
        renderPrazos();
        await screen.findAllByRole("table");
        const user = userEvent.setup();
        const busca = screen.getByRole("searchbox", {
            name: "Buscar nos prazos",
        });

        await user.type(busca, "A-1002");
        expect(grupos()).toHaveLength(1);
        expect(chip(/^Todas/)).toHaveTextContent("1");

        await user.clear(busca);
        await user.type(busca, "zzz");
        expect(screen.getByText("Nada com esses filtros")).toBeInTheDocument();
        await user.click(
            screen.getByRole("button", { name: "Limpar filtros" }),
        );
        expect(grupos()).toHaveLength(4);
    });

    it("clique na linha abre o detalhe da bolsa", async () => {
        renderPrazos();
        await screen.findAllByRole("table");
        const user = userEvent.setup();
        const tabela = within(grupos()[0] as HTMLElement).getByRole("table");
        await user.click(within(tabela).getByText("Arara A"));
        expect(localizacaoAtual()).toContain("bolsa=1");
        expect(
            await screen.findByRole("dialog", { name: /Maria Aparecida/ }),
        ).toBeInTheDocument();
    });
    it("ação rápida pede confirmação antes de mudar o status", async () => {
        setToken("jwt");
        const chamadas = mockApi({
            "GET /prazos": {
                data: {
                    vencidas: [vencida],
                    venceEmBreve: [],
                    noPrazo: [],
                    semMensagem: [],
                },
            },
            "PATCH /bolsas/1/status": {
                data: { ...vencida, status: "DEVOLVIDA" },
            },
        });
        renderApp(
            <Routes>
                <Route path="/prazos" element={<PrazosPage />} />
            </Routes>,
            { rota: "/prazos" },
        );
        await screen.findAllByRole("table");
        const user = userEvent.setup();
        const patches = () =>
            chamadas.filter((c) => c.method === "patch").length;

        const [botao] = screen.getAllByRole("button", {
            name: /como devolvida/,
        });
        await user.click(botao as HTMLElement);
        const dialogo = await screen.findByRole("alertdialog");
        expect(patches()).toBe(0);

        await user.click(
            within(dialogo).getByRole("button", { name: "Cancelar" }),
        );
        expect(patches()).toBe(0);
        expect(localizacaoAtual()).not.toContain("bolsa=");

        await user.click(botao as HTMLElement);
        await user.click(
            within(await screen.findByRole("alertdialog")).getByRole("button", {
                name: "Marcar devolvida",
            }),
        );
        await vi.waitFor(() => expect(patches()).toBe(1));
        expect(localizacaoAtual()).not.toContain("bolsa=");
    });
});
