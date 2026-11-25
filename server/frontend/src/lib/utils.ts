import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { CommandT } from "./types";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs))
}
export function formatNumber(value: number) {
    return value == null ? '—' : new Intl.NumberFormat().format(value);
}
export function formatUptime(value: number) {
    if (value == null) return '—';
    const days = Math.floor(value / 86400);
    const hours = Math.floor((value % 86400) / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    if (days) return `${days}d ${hours}h`;
    if (hours) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
}
export function commandUsage(command: CommandT, default_prefix?: string) {
    if (command.kind === 'slash') return `/${command.name}${command.signature ? ` ${command.signature}` : ''}`;
    return `${default_prefix || '{prefix}'}${command.name}${command.signature ? ` ${command.signature}` : ''}`;
}

