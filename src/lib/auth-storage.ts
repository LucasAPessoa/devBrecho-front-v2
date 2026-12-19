const TOKEN_KEY = "devbrecho.token";

export function getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
    localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
    localStorage.removeItem(TOKEN_KEY);
}

/** Aceita só caminhos internos ("/bolsas?x=1"), nunca URLs externas. */
export function safeRedirect(from: string | null | undefined): string {
    if (!from?.startsWith("/") || from.startsWith("//")) return "/";
    if (from.startsWith("/login")) return "/";
    return from;
}
