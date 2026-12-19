import { describe, expect, it } from "vitest";

import { apiBaseUrl } from "@/lib/api";
import {
    formatData,
    formatDataSemana,
    formatPrazoRelativo,
} from "@/lib/format";

describe("formatPrazoRelativo", () => {
    it("fala do futuro com 'vence em N dias'", () => {
        expect(formatPrazoRelativo(3)).toBe("vence em 3 dias");
        expect(formatPrazoRelativo(15)).toBe("vence em 15 dias");
    });

    it("fala do passado com 'venceu há N dias'", () => {
        expect(formatPrazoRelativo(-2)).toBe("venceu há 2 dias");
        expect(formatPrazoRelativo(-30)).toBe("venceu há 30 dias");
    });

    it("trata hoje, amanhã e ontem pelo nome", () => {
        expect(formatPrazoRelativo(0)).toBe("vence hoje");
        expect(formatPrazoRelativo(1)).toBe("vence amanhã");
        expect(formatPrazoRelativo(-1)).toBe("venceu ontem");
    });

    it("sem prazo quando a mensagem não foi enviada", () => {
        expect(formatPrazoRelativo(null)).toBe("sem mensagem enviada");
    });
});

describe("formatData", () => {
    it("formata data de negócio sem deslocar o dia por fuso", () => {
        expect(formatData("2026-12-01")).toBe("01/12/2026");
        expect(formatData(null)).toBe("—");
    });
});

describe("apiBaseUrl", () => {
    it("acrescenta /api e tolera barra no fim", () => {
        expect(apiBaseUrl("https://api.exemplo.com")).toBe(
            "https://api.exemplo.com/api",
        );
        expect(apiBaseUrl("https://api.exemplo.com/")).toBe(
            "https://api.exemplo.com/api",
        );
        expect(apiBaseUrl("")).toBe("/api");
    });
});

describe("formatDataSemana", () => {
    it("mostra dia da semana e mês curto, com ano só se for outro", () => {
        expect(formatDataSemana("2026-12-14", 2026)).toBe("segunda, 14 de dez");
        expect(formatDataSemana("2027-01-04", 2026)).toBe(
            "segunda, 4 de jan de 2027",
        );
    });
});
