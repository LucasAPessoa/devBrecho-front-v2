import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { THEME_STORAGE_KEY } from "@/lib/theme";
import { mockPrefersDark } from "@/test/match-media";
import { ThemeProvider } from "@/theme/theme-provider";

import { ThemeToggle } from "./theme-toggle";

const html = document.documentElement;

function renderToggle() {
    return render(
        <ThemeProvider>
            <ThemeToggle />
        </ThemeProvider>,
    );
}

afterEach(() => {
    vi.restoreAllMocks();
    html.classList.remove("dark");
});

describe("ThemeToggle", () => {
    it("começa em Sistema e segue o aparelho, inclusive quando ele muda", () => {
        const mq = mockPrefersDark(false);
        renderToggle();
        expect(screen.getByRole("button", { name: "Sistema" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(html).not.toHaveClass("dark");

        act(() => mq.setDark(true));
        expect(html).toHaveClass("dark");

        act(() => mq.setDark(false));
        expect(html).not.toHaveClass("dark");
    });

    it("Escuro e Claro trocam a classe do <html> e ficam salvos", async () => {
        const user = userEvent.setup();
        mockPrefersDark(false);
        renderToggle();

        await user.click(screen.getByRole("button", { name: "Escuro" }));
        expect(html).toHaveClass("dark");
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
        expect(screen.getByRole("button", { name: "Escuro" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );

        await user.click(screen.getByRole("button", { name: "Claro" }));
        expect(html).not.toHaveClass("dark");
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");

        await user.click(screen.getByRole("button", { name: "Sistema" }));
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
    });

    it("escolha fixa ignora a mudança do sistema", async () => {
        const user = userEvent.setup();
        const mq = mockPrefersDark(true);
        renderToggle();
        expect(html).toHaveClass("dark");

        await user.click(screen.getByRole("button", { name: "Claro" }));
        act(() => mq.setDark(true));
        expect(html).not.toHaveClass("dark");
    });

    it("restaura a escolha salva ao montar", () => {
        mockPrefersDark(false);
        localStorage.setItem(THEME_STORAGE_KEY, "dark");
        renderToggle();
        expect(html).toHaveClass("dark");
        expect(screen.getByRole("button", { name: "Escuro" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });
});
