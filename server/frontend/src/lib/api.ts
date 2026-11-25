import type { meResponse } from "./types";

export async function get(path: string, init?: RequestInit) {
    let resp = await fetch("/api/v1" + path, init);
    return await resp.json() as any;
}
export async function get_me(token: string) {
    let resp = await get("/me", {
        headers: {
            "Authorization": "Bearer " + token
        }
    }) as unknown;
    return resp as meResponse;
}
export async function logout() {
    await get("/auth/logout")
}