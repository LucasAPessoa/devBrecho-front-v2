import { api } from "@/lib/api";
import type { Dashboard, Prazos } from "@/types/api";

export async function obterDashboard(): Promise<Dashboard> {
    const { data } = await api.get<Dashboard>("/dashboard");
    return data;
}

export async function obterPrazos(): Promise<Prazos> {
    const { data } = await api.get<Prazos>("/prazos");
    return data;
}
