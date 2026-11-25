import type {APIUser, Snowflake } from 'discord-api-types/v10';

interface BaseCommandT {
    name: string;
    description: string;
    signature: string;
    cog: string | null;
}

export type PrefixCommandT = BaseCommandT & {
    kind: "prefix";
    help: string;
    aliases: string[];
};

export type SlashCommandT = BaseCommandT & {
    kind: "slash";
    help?: never;
    aliases?: never;
};

export type CommandT = PrefixCommandT | SlashCommandT;

export interface meResponseU {
    authenticated: false;
    message: string;
    status: number;
}
export interface meResponseA {
    authenticated: true;
    user: APIUser;
    guilds: {
        active_cogs: string[];
        bot_present: boolean;
        can_manage: boolean;
        icon: string | null;
        id: Snowflake;
        member_count: number | null;
        name: string;
        owner: boolean;
        permissions: number;
        roles_count: number | null;
        text_channels: number | null;
        voice_channels: number | null;
        user_top_role: string | null;
    }[];
    ipc: {
        channel: string;
        ok: boolean;
        rtt_ms: number;
        corr_id: string
    };
    bot_invite_client_id: Snowflake;
    telemetry: null;
    status: number;
}
export type meResponse = meResponseA | meResponseU;