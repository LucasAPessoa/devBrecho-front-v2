import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BolsaPills, SituacaoPill, StatusPill } from "@/components/status-pill";
import type { SituacaoPrazo } from "@/types/api";

const situacoes: [SituacaoPrazo, string, string][] = [
    ["VENCIDA", "Vencida", "bg-danger-soft"],
    ["VENCE_EM_BREVE", "Vence em breve", "bg-warning-soft"],
    ["NO_PRAZO", "No prazo", "bg-success-soft"],
    ["SEM_MENSAGEM", "Sem mensagem", "bg-neutral-soft"],
];

describe("pills de status", () => {
    it.each(situacoes)(
        "situação %s mostra texto, ícone e cor",
        (situacao, texto, cor) => {
            render(<SituacaoPill situacao={situacao} />);
            const pill = screen.getByText(texto);
            expect(pill).toHaveClass(cor);
            expect(pill.querySelector("svg")).not.toBeNull();
        },
    );

    it("devolvida é azul e doada é violeta", () => {
        render(
            <>
                <StatusPill status="DEVOLVIDA" />
                <StatusPill status="DOADA" />
            </>,
        );
        expect(screen.getByText("Devolvida")).toHaveClass("bg-info-soft");
        expect(screen.getByText("Doada")).toHaveClass("bg-violet-soft");
    });

    it("bolsa que não está ativa mostra o destino, não a situação do prazo", () => {
        render(
            <BolsaPills
                bolsa={{ status: "DEVOLVIDA", situacaoPrazo: "VENCIDA" }}
            />,
        );
        expect(screen.getByText("Devolvida")).toBeInTheDocument();
        expect(screen.queryByText("Vencida")).not.toBeInTheDocument();
    });

    it("bolsa arquivada ganha o pill 'Arquivada'", () => {
        render(
            <BolsaPills
                bolsa={{
                    status: "DOADA",
                    situacaoPrazo: "NO_PRAZO",
                    arquivadaEm: "2026-12-10T10:00:00Z",
                }}
            />,
        );
        expect(screen.getByText("Doada")).toBeInTheDocument();
        expect(screen.getByText("Arquivada")).toBeInTheDocument();
    });
});
