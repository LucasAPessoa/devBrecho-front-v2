import { api } from "@/lib/api";
import type { LoginInput, LoginResponse, Usuario } from "@/types/api";

export async function login(input: LoginInput): Promise<LoginResponse> {
    const { data } = await api.post<LoginResponse>("/auth/login", input);
    return data;
}

export async function me(): Promise<Usuario> {
    const { data } = await api.get<Usuario>("/auth/me");
    return data;
}
