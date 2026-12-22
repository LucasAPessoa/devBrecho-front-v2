import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { setToken } from "@/lib/auth-storage";
import { exportarEstante } from "@/lib/exportar-estante";
import { BolsasPage } from "@/pages/bolsas/bolsas-page";
import { bolsas, setores } from "@/test/fixtures";
import { mockApi } from "@/test/mock-api";
import { localizacaoAtual, renderApp } from "@/test/render";

vi.mock("@/lib/exportar-estante", () => ({
    exportarEstante: vi.fn(async (lista: unknown[]) => lista.length),
}));

function renderBolsas(rota = "/bolsas") {
    setToken("jwt");
    const chamadas = mockApi({
        "GET /bolsas": { data: bolsas },
        "GET /setores": { data: setores },
    });
    renderApp(
        <Routes>
            <Route path="/bolsas" element={<BolsasPage />} />
        </Routes>,
        { rota },
    );
    return chamadas;
}

function chip(nome: RegExp) {
    return screen.getByRole("button", { name: nome });
}

describe("Lista de bolsas", () => {
    it("renderiza os dados do contrato: fornecedora, setor, peças, prazo e pill", async () => {
        const chamadas = renderBolsas();
        const tabela = await screen.findByRole("table");
        const linhas = within(tabela).getAllByRole("row").slice(1);
        expect(linhas).toHaveLength(5);

        const maria = linhas[0] as HTMLElement;
        expect(
            within(maria).getByText("Maria Aparecida Souza"),
        ).toBeInTheDocument();
        expect(within(maria).getByText("F012")).toBeInTheDocument();
        expect(within(maria).getByText("Arara A")).toBeInTheDocument();
        expect(within(maria).getByText("3")).toBeInTheDocument();
        expect(within(maria).getByText("venceu há 4 dias")).toBeInTheDocument();
        expect(within(maria).getByText("Vencida")).toBeInTheDocument();

        expect(within(tabela).getByText("vence em 3 dias")).toBeInTheDocument();
        expect(within(tabela).getByText("Devolvida")).toBeInTheDocument();

        const listagem = chamadas.find((c) => c.url === "/bolsas");
        expect(listagem?.params).toMatchObject({ arquivadas: "false" });
    });

    it("chips mostram a contagem e filtram a lista", async () => {
        renderBolsas();
        await screen.findByRole("table");

        expect(chip(/^Todas/)).toHaveTextContent("5");
        // A bolsa devolvida com prazo vencido não conta como "Vencida".
        expect(chip(/^Vencidas/)).toHaveTextContent("1");
        expect(chip(/^Vencem em breve/)).toHaveTextContent("1");
        expect(chip(/^No prazo/)).toHaveTextContent("1");
        expect(chip(/^Sem mensagem/)).toHaveTextContent("1");
        expect(chip(/^Devolvidas/)).toHaveTextContent("1");
        expect(chip(/^Doadas/)).toHaveTextContent("0");

        const user = userEvent.setup();
        await user.click(chip(/^Vencem em breve/));

        const tabela = screen.getByRole("table");
        const linhas = within(tabela).getAllByRole("row").slice(1);
        expect(linhas).toHaveLength(1);
        expect(
            within(linhas[0] as HTMLElement).getByText("Joana Ribeiro"),
        ).toBeInTheDocument();
        expect(chip(/^Vencem em breve/)).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(localizacaoAtual()).toContain("situacao=VENCE_EM_BREVE");

        await user.click(chip(/^Devolvidas/));
        expect(
            within(screen.getByRole("table")).getByText("Tereza Nunes"),
        ).toBeInTheDocument();
        expect(localizacaoAtual()).toContain("status=DEVOLVIDA");
    });

    it("abre já filtrado pela URL (link do Início) e mostra vazio útil", async () => {
        renderBolsas("/bolsas?status=DOADA");
        expect(
            await screen.findByText("Nada com esses filtros"),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "Limpar filtros" }),
        ).toBeInTheDocument();
    });

    it("Exportar estante busca só ativas não arquivadas, ignorando os filtros da tela", async () => {
        const chamadas = renderBolsas("/bolsas?setorId=2&situacao=VENCIDA");
        await screen.findByRole("table");

        const user = userEvent.setup();
        await user.click(
            screen.getByRole("button", { name: /Exportar estante/ }),
        );

        await vi.waitFor(() => expect(exportarEstante).toHaveBeenCalled());
        const exportacao = chamadas.at(-1);
        expect(exportacao?.params).toEqual({
            status: "ATIVA",
            arquivadas: "false",
        });
        expect(vi.mocked(exportarEstante).mock.calls[0]?.[0]).toHaveLength(5);
    });
});
