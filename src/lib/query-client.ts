import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api";

export function createQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                staleTime: 30_000,
                refetchOnWindowFocus: true,
                // Erro 4xx não melhora tentando de novo.
                retry: (failureCount, error) =>
                    !(
                        error instanceof ApiError &&
                        error.status >= 400 &&
                        error.status < 500
                    ) && failureCount < 2,
            },
        },
    });
}
