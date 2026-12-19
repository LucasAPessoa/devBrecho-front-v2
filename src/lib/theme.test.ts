import { afterEach, describe, expect, it, vi } from "vitest";

import { mockPrefersDark } from "@/test/match-media";

import {
    applyTheme,
    readThemePref,
    resolveTheme,
    saveThemePref,
    THEME_STORAGE_KEY,
    watchSystemTheme,
} from "./theme";

afterEach(() => {
    vi.restoreAllMocks();
    document.documentElement.classList.remove("dark");
});

describe("resolveTheme", () => {
    it("sistema segue o prefers-color-scheme", () => {
        mockPrefersDark(true);
        expect(resolveTheme("system")).toBe("dark");
        mockPrefersDark(false);
        expect(resolveTheme("system")).toBe("light");
    });

    it("claro e escuro ignoram o sistema", () => {
        mockPrefersDark(true);
        expect(resolveTheme("light")).toBe("light");
        mockPrefersDark(false);
        expect(resolveTheme("dark")).toBe("dark");
    });
});

describe("persistência", () => {
    it("sem nada salvo, a preferência é sistema", () => {
        expect(readThemePref()).toBe("system");
    });

    it("salva e lê claro/escuro; sistema apaga a chave", () => {
        saveThemePref("dark");
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
        expect(readThemePref()).toBe("dark");
        saveThemePref("light");
        expect(readThemePref()).toBe("light");
        saveThemePref("system");
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
        expect(readThemePref()).toBe("system");
    });

    it("valor inválido volta para sistema", () => {
        localStorage.setItem(THEME_STORAGE_KEY, "roxo");
        expect(readThemePref()).toBe("system");
    });

    it("storage que falha não quebra: lê sistema e salvar não lança", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("SecurityError");
        });
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("QuotaExceededError");
        });
        expect(readThemePref()).toBe("system");
        expect(() => saveThemePref("dark")).not.toThrow();
    });
});

describe("applyTheme", () => {
    it("troca a classe .dark, o color-scheme e o theme-color", () => {
        const meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.append(meta);

        applyTheme("dark");
        const root = document.documentElement;
        expect(root).toHaveClass("dark");
        expect(root.style.colorScheme).toBe("dark");
        expect(meta.content).toBe("#171210");

        applyTheme("light");
        expect(root).not.toHaveClass("dark");
        expect(root.style.colorScheme).toBe("light");
        expect(meta.content).toBe("#FAF7F2");
        meta.remove();
    });
});

describe("watchSystemTheme", () => {
    it("avisa a mudança do sistema e para de ouvir no unsubscribe", () => {
        const mq = mockPrefersDark(false);
        const onChange = vi.fn();
        const stop = watchSystemTheme(onChange);
        mq.setDark(true);
        expect(onChange).toHaveBeenCalledWith(true);
        stop();
        expect(mq.listeners.size).toBe(0);
    });
});
