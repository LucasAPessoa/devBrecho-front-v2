import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "@/auth/auth-context";

/** Guarda de rota: sem token, manda para /login lembrando de onde veio. */
export function RequireAuth() {
    const { token } = useAuth();
    const location = useLocation();

    if (!token) {
        const from = location.pathname + location.search;
        const search =
            from && from !== "/" ? `?from=${encodeURIComponent(from)}` : "";
        return <Navigate to={`/login${search}`} replace />;
    }

    return <Outlet />;
}
