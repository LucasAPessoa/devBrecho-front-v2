/// <reference types="vitest/config" />
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [tailwindcss(), react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    build: {
        rollupOptions: {
            output: {
                // Separa as libs (mudam pouco) do código do app, para cache.
                manualChunks: {
                    react: [
                        "react",
                        "react-dom",
                        "react-dom/client",
                        "react-router-dom",
                    ],
                    dados: [
                        "@tanstack/react-query",
                        "axios",
                        "zod",
                        "react-hook-form",
                        "date-fns",
                    ],
                    ui: ["radix-ui", "cmdk", "sonner", "lucide-react"],
                },
            },
        },
    },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: ["./src/test/setup.ts"],
        css: false,
    },
});
