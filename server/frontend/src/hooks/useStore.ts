import type { meResponse, meResponseA } from "@/lib/types";
import type { APIUser, Snowflake } from "discord-api-types/v10";
import { create } from 'zustand';

interface AuthState {
    isLoading: boolean;
    isAuthenticated: boolean;
    error: { message: string; status: number } | null;
    user: APIUser | null;
    guilds: meResponseA['guilds'];
    ipc: meResponseA['ipc'] | null;
    botInviteClientId: Snowflake | null;

    setMeResponse: (response: meResponse) => void;
    resetAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    isLoading: true,
    isAuthenticated: false,
    error: null,
    user: null,
    guilds: [],
    ipc: null,
    botInviteClientId: null,

    setMeResponse: (response: meResponse) => {
        if (response.authenticated) {
            set({
                isLoading: false,
                isAuthenticated: true,
                error: null,
                user: response.user,
                guilds: response.guilds,
                ipc: response.ipc,
                botInviteClientId: response.bot_invite_client_id,
            });
        } else {
            set({
                isLoading: false,
                isAuthenticated: false,
                error: { message: response.message, status: response.status },
                user: null,
                guilds: [],
                ipc: null,
                botInviteClientId: null,
            });
        }
    },

    resetAuth: () => set({
        isLoading: false,
        isAuthenticated: false,
        error: null,
        user: null,
        guilds: [],
        ipc: null,
        botInviteClientId: null,
    })
}));

// const user = useAuthStore((state) => state.user);
//   const isAuthenticated = useAuthStore((state) => state.isAuthenticated);