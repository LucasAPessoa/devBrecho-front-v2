/// <reference types="vite/client" />

interface ImportMetaEnv {
    /** URL base da API, sem o sufixo /api. */
    readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
