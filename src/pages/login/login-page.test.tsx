import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { getToken } from "@/lib/auth-storage";
import { LoginPage } from "@/pages/login/login-page";
import { mockApi } from "@/test/mock-api";
import { localizacaoAtual, renderApp } from "@/test/render";

function Rotas() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/prazos" element={<p>tela de prazos</p>} />
        </Routes>
    );
}

async function preencher(email: string, senha: string) {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText("E-mail"), email);
    await user.type(screen.getByLabelText("Senha"), senha);
    await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("Login", () => {
    it("mostra a mensagem de erro da API, não a do axios", async () => {
        mockApi({
            "POST /auth/login": {
                status: 401,
                data: {
                    error: {
                        code: "UNAUTHORIZED",
                        message: "E-mail ou senha inválidos",
                    },
                },
            },
        });
        renderApp(<Rotas />, { rota: "/login" });

        await preencher("ana@brecho.com.br", "errada");

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "E-mail ou senha inválidos",
        );
        expect(screen.queryByText(/status code/i)).not.toBeInTheDocument();
        expect(getToken()).toBeNull();
        expect(localizacaoAtual()).toBe("/login");
    });

    it("mostra a mensagem do rate limit", async () => {
        mockApi({
            "POST /auth/login": {
                status: 429,
                data: {
                    error: {
                        code: "RATE_LIMIT",
                        message: "Muitas tentativas. Espere um minuto.",
                    },
                },
            },
        });
        renderApp(<Rotas />, { rota: "/login" });
        await preencher("ana@brecho.com.br", "x");
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Muitas tentativas. Espere um minuto.",
        );
    });

    it("com sucesso, salva o token e volta para a rota de origem", async () => {
        const chamadas = mockApi({
            "POST /auth/login": {
                data: {
                    token: "jwt-ok",
                    user: { id: "u1", nome: "Ana", email: "ana@brecho.com.br" },
                },
            },
        });
        renderApp(<Rotas />, {
            rota: `/login?from=${encodeURIComponent("/prazos")}`,
        });
        await preencher("ana@brecho.com.br", "certa");

        expect(await screen.findByText("tela de prazos")).toBeInTheDocument();
        expect(getToken()).toBe("jwt-ok");
        expect(JSON.parse(String(chamadas[0]?.data))).toEqual({
            email: "ana@brecho.com.br",
            senha: "certa",
        });
    });

    it("valida campos vazios sem chamar a API", async () => {
        const chamadas = mockApi({});
        renderApp(<Rotas />, { rota: "/login" });
        await userEvent
            .setup()
            .click(screen.getByRole("button", { name: "Entrar" }));
        await waitFor(() =>
            expect(screen.getByText("Informe o e-mail")).toBeInTheDocument(),
        );
        expect(chamadas).toHaveLength(0);
    });
});
