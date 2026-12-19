import { vi } from "vitest";

/**
 * matchMedia controlável: `setDark` muda o prefers-color-scheme e dispara o
 * evento "change", como o navegador faz quando o sistema troca de tema.
 */
export function mockPrefersDark(initial: boolean) {
    let matches = initial;
    const listeners = new Set<(e: MediaQueryListEvent) => void>();
    const mql = {
        get matches() {
            return matches;
        },
        media: "(prefers-color-scheme: dark)",
        onchange: null,
        addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) =>
            listeners.add(cb),
        removeEventListener: (
            _: string,
            cb: (e: MediaQueryListEvent) => void,
        ) => listeners.delete(cb),
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
    } as unknown as MediaQueryList;
    vi.spyOn(window, "matchMedia").mockImplementation(() => mql);
    return {
        listeners,
        setDark(next: boolean) {
            matches = next;
            for (const cb of listeners) {
                cb({ matches: next } as MediaQueryListEvent);
            }
        },
    };
}
