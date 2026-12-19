/**
 * Tema claro/escuro. A preferência ("system", "light" ou "dark") fica no
 * localStorage; "system" segue o prefers-color-scheme do aparelho.
 *
 * O script inline do index.html repete esta lógica (chave, consulta e cores)
 * para aplicar a classe antes do React e evitar o flash de tema errado.
 */
export type ThemePref = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const THEME_STORAGE_KEY = "devbrecho.tema";
export const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Cor da barra do navegador (meta theme-color): o --background de cada tema. */
export const THEME_COLOR: Record<ResolvedTheme, string> = {
    light: "#FAF7F2",
    dark: "#171210",
};

function isThemePref(value: unknown): value is ThemePref {
    return value === "system" || value === "light" || value === "dark";
}

/** Lê a preferência salva. Storage indisponível ou valor estranho: "system". */
export function readThemePref(): ThemePref {
    try {
        const value = window.localStorage.getItem(THEME_STORAGE_KEY);
        return isThemePref(value) ? value : "system";
    } catch {
        return "system";
    }
}

/** Salva a preferência; "system" apaga a chave. Falha do storage é ignorada. */
export function saveThemePref(pref: ThemePref): void {
    try {
        if (pref === "system") {
            window.localStorage.removeItem(THEME_STORAGE_KEY);
        } else {
            window.localStorage.setItem(THEME_STORAGE_KEY, pref);
        }
    } catch {
        // Storage cheio, bloqueado ou modo privado: o tema vale só nesta aba.
    }
}

function darkQuery(): MediaQueryList | null {
    if (typeof window === "undefined" || !window.matchMedia) return null;
    return window.matchMedia(DARK_QUERY);
}

export function systemPrefersDark(): boolean {
    return darkQuery()?.matches ?? false;
}

export function resolveTheme(
    pref: ThemePref,
    prefersDark: boolean = systemPrefersDark(),
): ResolvedTheme {
    if (pref === "system") return prefersDark ? "dark" : "light";
    return pref;
}

/** Aplica o tema no <html> (classe .dark, color-scheme) e no theme-color. */
export function applyTheme(theme: ResolvedTheme, doc: Document = document) {
    const root = doc.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    doc.querySelector('meta[name="theme-color"]')?.setAttribute(
        "content",
        THEME_COLOR[theme],
    );
}

/** Avisa quando o prefers-color-scheme do sistema muda. Devolve o unsubscribe. */
export function watchSystemTheme(
    onChange: (prefersDark: boolean) => void,
): () => void {
    const query = darkQuery();
    if (!query) return () => {};
    const handler = (event: MediaQueryListEvent) => onChange(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
}
