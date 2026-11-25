import LoadingSpinner from "@/components/LoadingSpinner";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { get } from "@/lib/api";
import type { Snowflake } from "discord-api-types/globals";
import { CakeIcon, ChartLineIcon, ChevronDownIcon, CogIcon, GlobeIcon, HandIcon, LightbulbIcon, PartyPopperIcon, PhoneIcon, ScrollIcon, ShieldCogIcon, SlidersHorizontal, StarIcon, TicketIcon, Volume2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuPortal, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import ToggleSwitch from "@/components/ui/switch";

type DataT = {
    _id: string;
    command_prefix: string;
    moderator_config: {
        moderator_role_ids: [];
        moderator_logs_channel_id: Snowflake | null;
        mute_role_id: Snowflake | null;
    };
    channels: ({
        id: Snowflake;
        name: string;
        type: "text" | "private" | "voice" | "group" | "category" | "news" | "news_thread" | "public_thread" | "private_thread" | "stage_voice" | "forum" | "media";
        position: number;
        bot_can_send: boolean | null;
    } & ({
        category_id: null;
        category: null;
    } | {
        category_id: Snowflake;
        category: string;
    }))[];
    roles: {
        id: Snowflake;
        name: string;
        color: number;
        position: number;
        hoist: boolean;
        managed: boolean;
        mentionable: boolean;
        is_default: boolean;
        assignable: boolean;
        permissions: string;
    }[];
    welcome_config: {
        enabled: boolean;
        on_member_join_message: string | null;
        on_member_join_channel_id: Snowflake | null;
        on_member_join_role_id: Snowflake | null;
        on_member_leave_message: string | null;
        on_member_leave_channel_id: Snowflake | null;
        on_member_join_style?: "text" | "embed" | "card";
        on_member_leave_style?: "text" | "embed" | "card";
        accent_color?: number | null;
        banner_url?: string | null;
    }
};

interface ConfigT {
    saving: boolean;
    data: DataT;
    save: <T>(callback: () => Promise<T>) => Promise<T>;
    guild_id: string;
}

function intToHex(colorInt: number) {
    if (!colorInt || colorInt === 0) {
        return '#000000';
    }

    return '#' + colorInt.toString(16).padStart(6, '0');
}
export default function GuildConfig() {
    const location = useLocation();
    const pathParts = location.pathname.split("/").filter(Boolean).slice(1);
    const [saving, setSaving] = useState(false);
    const guild_id = pathParts[1];
    const [data, setData] = useState<DataT | any>({});
    const categories = {
        general: CogIcon,
        moderation: ShieldCogIcon,
        welcomer: HandIcon,
        leveling: ChartLineIcon,
        starboard: StarIcon,
        giveaways: PartyPopperIcon,
        tickets: TicketIcon,
        suggestions: LightbulbIcon,
        birthdays: CakeIcon,
        voice_hub: Volume2,
        telephone: PhoneIcon,
        global_chat: GlobeIcon,
        event_logs: ScrollIcon,
        commands: SlidersHorizontal
    };
    const [activeCategory, setActiveCategory] = useState("general");

    async function get_config() {
        const res = await get("/guilds/" + guild_id + "/config");
        const data = res["data"];
        setData(data);
    }
    async function save<T>(callback: () => Promise<T>) {
        setSaving(true);
        try {
            const resp = await callback();
            get_config();
            setSaving(false);
            return resp;
        } catch (err) {
            setSaving(false);
            throw err;
        }
    }
    useEffect(() => { get_config() }, []);

    return data._id ? <>
        <div className="flex w-full">
            <div className="flex flex-col w-[7%]">
                {Object.entries(categories).map(([category, Icon]) => (
                    <div
                        key={category}
                        className={
                            "flex flex-col items-end justify-center h-40 pr-4 " +
                            (category === activeCategory ?
                                "bg-black/20 rounded-l-4xl border-border border-l border-b border-t" :
                                "bg-black/5 rounded-l-4xl border-r-white border-l-black/5 border border-black/20 cursor-pointer"
                            )
                        }
                        onClick={() => setActiveCategory(category)}>
                        <Icon className="h-10 w-10" />
                    </div>
                ))}
            </div>
            <div className="w-[93%] bg-black/20 p-4 rounded-lg">
                {activeCategory === "general" && <GeneralConfig
                    saving={saving}
                    data={data}
                    save={save}
                    guild_id={guild_id}
                />}
                {activeCategory === "moderation" && <ModerationConfig
                    saving={saving}
                    data={data}
                    save={save}
                    guild_id={guild_id}
                />}
                {activeCategory === "welcomer" && <WelcomerConfig
                    saving={saving}
                    data={data}
                    save={save}
                    guild_id={guild_id}
                />}
            </div>
        </div>
    </> : <LoadingSpinner />;
}
function GeneralConfig({
    saving, data, save, guild_id
}: ConfigT) {
    const [prefix, setPrefix] = useState("");
    useEffect(() => {
        setPrefix(data.command_prefix);
    }, [data]);
    function update_prefix() {
        return save(async () => {
            const r = (await get("/guilds/" + guild_id + "/config/prefix", {
                method: "post", body: JSON.stringify({
                    command_prefix: prefix
                })
            })).data;
            if (!r?.success) alert("Failed to update the prefix: " + r.message);
            else alert("Succesfully changed the prefix!");
        });
    }
    return <>
        <div className="flex flex-col w-full">
            <div className="w-full m-2 p-2">
                <div className="font-bold text-4xl border-b mb-4">General</div>

                <div className="text-2xl">Prefix</div>
                <div className="flex gap-4 w-full">
                    <input
                        className="w-70"
                        type="text"
                        value={prefix}
                        onChange={e => setPrefix(e.target.value)}
                        required
                    />
                    <button
                        className="w-15 cursor-pointer bg-green-600 p-2 rounded-md disabled:bg-green-800 disabled:cursor-default"
                        disabled={!prefix || saving || prefix === data?.command_prefix}
                        onClick={update_prefix}
                    >{saving ? "..." : "Save"}</button>
                </div>
            </div>
        </div>
    </>
}

function ModerationConfig({
    saving, data, save, guild_id
}: ConfigT) {
    const [selectedRoles, setModRoles] = useState<Snowflake[]>([]);
    const [modLogChannel, setModLogChannel] = useState<Snowflake | null>(null);
    const [muteRoleId, setMuteRoleId] = useState<Snowflake | null>(null);
    const [canSave, setCanSave] = useState(false);

    const toggleItem = (item: string) => {
        setModRoles((prev) =>
            prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
        );
    };
    useEffect(() => {
        setModRoles(data?.moderator_config?.moderator_role_ids || []);
        setModLogChannel(data?.moderator_config?.moderator_logs_channel_id);
        setMuteRoleId(data?.moderator_config?.mute_role_id);
    }, [data]);
    useEffect(() => {
        const initialRoleIds = data?.moderator_config?.moderator_role_ids ?? [];

        const rolesChanged =
            initialRoleIds.length !== selectedRoles.length ||
            !initialRoleIds.every((id) => selectedRoles.includes(id)) || muteRoleId !== data?.moderator_config?.mute_role_id;
        const channelChanged = modLogChannel !== data?.moderator_config?.moderator_logs_channel_id;
        setCanSave(rolesChanged || channelChanged);
    }, [data, modLogChannel, muteRoleId, selectedRoles]);

    function update_mod() {
        return save(async () => {
            const r = (await get("/guilds/" + guild_id + "/config/moderation", {
                method: "post", body: JSON.stringify({
                    data: {
                        moderator_logs_channel_id: modLogChannel,
                        moderator_role_ids: selectedRoles,
                        mute_role_id: muteRoleId
                    }
                })
            })).data;
            if (!r?.success) alert("Failed to save the changes: " + r.message);
            else alert("Succesfully saved the changes!");
        });
    }

    return <>
        <div className="flex flex-col w-full">
            <div className="w-full m-2 p-2">
                <div className="font-bold text-4xl border-b mb-4">Moderation</div>

                <div className="w-full my-4">
                    <div className="font-bold mb-1">Mod Log Channel</div>
                    <Select onValueChange={val => setModLogChannel(val === "null" ? null : val)} value={modLogChannel || "null"}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mod logs channel" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel className="-ml-3">Channels <hr /></SelectLabel>
                                <SelectItem value="null">No Channel</SelectItem>
                                {data.channels.filter(channel => channel.type === "text").map(channel => (
                                    <SelectItem key={channel.id} value={channel.id}>{channel.name}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Mute Role</div>
                    <Select onValueChange={val => setMuteRoleId(val === "null" ? null : val)} value={muteRoleId || "null"}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mute Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel className="-ml-3">Available Roles <hr /></SelectLabel>
                                <SelectItem value="null">No Role</SelectItem>
                                {data.roles.filter(roles => roles.assignable).map(role => (
                                    <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Moderator Roles</div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <div
                                role="button"
                                tabIndex={0}
                                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1"
                                onKeyDown={(e) => {
                                    if (
                                        (e.key === "Backspace" || e.key === "Delete") &&
                                        selectedRoles.length > 0 &&
                                        e.currentTarget === e.target
                                    ) {
                                        e.preventDefault();
                                        const lastSelectedId = selectedRoles[selectedRoles.length - 1];
                                        toggleItem(lastSelectedId);
                                    }
                                }}>
                                <div className="flex gap-3 items-center text-md">
                                    {selectedRoles.length <= 0 ? "No Roles" :
                                        data.roles.filter(role => selectedRoles.includes(role.id)).map(role => (
                                            <div
                                                key={role.id}
                                                className="bg-primary/30 px-1 rounded-xs flex gap-2 hover:bg-accent/30"
                                                onPointerDown={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleItem(role.id);
                                                }}
                                            >{role.name} <X /></div>
                                        ))
                                    }
                                </div>
                                <div>
                                    <ChevronDownIcon className="h-4 w-4 opacity-50" />
                                </div>
                            </div>
                        </DropdownMenuTrigger>

                        <DropdownMenuPortal>
                            <DropdownMenuContent className="w-(--radix-dropdown-menu-trigger-width)">
                                <DropdownMenuLabel className="ml-3">Available Roles <hr /></DropdownMenuLabel>
                                {data.roles.map((role) => (
                                    <DropdownMenuCheckboxItem
                                        key={role.id}
                                        checked={selectedRoles.includes(role.id)}
                                        onCheckedChange={() => toggleItem(role.id)}
                                        onSelect={(e) => e.preventDefault()}
                                    >
                                        {role.name}
                                    </DropdownMenuCheckboxItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenuPortal>
                    </DropdownMenu>
                </div>
                <div className="flex justify-center">
                    <button
                        className="w-15 cursor-pointer bg-green-600 p-2 rounded-md disabled:bg-green-800 disabled:cursor-default"
                        disabled={!canSave}
                        onClick={update_mod}
                    >{saving ? "..." : "Save"}</button>
                </div>
            </div>
        </div>
    </>
}

function WelcomerConfig({
    saving, data, save, guild_id
}: ConfigT) {
    const [enabled, enable] = useState(false);
    const [joinChannel, setJoinChannel] = useState<Snowflake | null>(null);
    const [joinMessage, setJoinMessage] = useState<string | null>(null);
    const [joinRole, setJoinRole] = useState<Snowflake | null>(null);
    const [leaveChannel, setLeaveChannel] = useState<Snowflake | null>(null);
    const [leaveMessage, setLeaveMessage] = useState<string | null>(null);
    const [joinStyle, setJoinStyle] = useState<"text" | "embed" | "card">("card");
    const [leaveStyle, setLeaveStyle] = useState<"text" | "embed" | "card">("card");
    const [accentColor, setAccentColor] = useState<number | null | undefined>(null);
    const [banner_url, setBannerUrl] = useState<string | null | undefined>(null);
    const [canSave, setCanSave] = useState(false);

    useEffect(() => {
        enable(data.welcome_config?.enabled);
        if (!data.welcome_config) return;
        setJoinChannel(data.welcome_config.on_member_join_channel_id);
        setJoinMessage(data.welcome_config.on_member_join_message);
        setJoinRole(data.welcome_config.on_member_join_role_id);
        setLeaveChannel(data.welcome_config.on_member_leave_channel_id);
        setLeaveMessage(data.welcome_config.on_member_leave_message);
        setJoinStyle(data.welcome_config.on_member_join_style ?? "card");
        setLeaveStyle(data.welcome_config.on_member_leave_style ?? "card");
        setAccentColor(data.welcome_config.accent_color);
        setBannerUrl(data.welcome_config.banner_url);
    }, [data]);
    useEffect(() => {
        const roleChanged = data.welcome_config.on_member_join_role_id !== joinRole;
        const channelsChanged = joinChannel !== data.welcome_config.on_member_join_channel_id || leaveChannel !== data.welcome_config.on_member_leave_channel_id;
        const messageChanged = data.welcome_config.on_member_join_message !== joinMessage || data.welcome_config.on_member_leave_message !== leaveMessage;
        let bannerChanged = false;
        let accentChanged = false;
        const styleChanged =
            (data.welcome_config.on_member_join_style ?? "card") !== joinStyle
            || (data.welcome_config.on_member_leave_style ?? "card") !== leaveStyle;
        if ([joinStyle, leaveStyle].includes("embed")) accentChanged = data.welcome_config.accent_color !== accentColor;
        if ([joinStyle, leaveStyle].includes("card")) {
            accentChanged = data.welcome_config.accent_color !== accentColor;
            bannerChanged = (data.welcome_config.banner_url || "") !== (banner_url || "");
        }
        setCanSave(enabled !== data.welcome_config.enabled || roleChanged || channelsChanged || messageChanged || bannerChanged || accentChanged || styleChanged);
    }, [data, enabled, joinChannel, joinMessage, joinRole, leaveChannel, leaveMessage, joinStyle, leaveStyle, accentColor, banner_url]);
    function save_changes() {
        return save(async () => {
            const new_data = {
                enabled: enabled,
                on_member_join_channel_id: joinChannel,
                on_member_join_role_id: joinRole,
                on_member_leave_channel_id: leaveChannel,
                on_member_join_message: joinMessage,
                on_member_leave_message: leaveMessage
            } as typeof data.welcome_config;
            if (joinStyle !== (data.welcome_config.on_member_join_style ?? "card")) new_data['on_member_join_style'] = joinStyle;
            if (leaveStyle !== (data.welcome_config.on_member_leave_style ?? "card")) new_data['on_member_leave_style'] = leaveStyle;
            if (accentColor !== data.welcome_config.accent_color) new_data["accent_color"] = accentColor;
            if ([joinStyle, leaveStyle].includes("card") && (data.welcome_config.banner_url || "") !== (banner_url || "")) new_data["banner_url"] = banner_url;
            const r = (await get("/guilds/" + guild_id + "/config/welcomer", {
                method: "post", body: JSON.stringify({
                    data: new_data
                })
            })).data;
            if (!r?.success) alert("Failed to save the changes: " + r.message);
            else alert("Succesfully saved the changes!");
        });
    }
    return <>
        <div className="flex flex-col w-full">
            <div className="w-full m-2 p-2">
                <div className="font-bold text-4xl border-b mb-4">Welcome & Leave</div>

                <div className="flex justify-between w-full mt-4 px-10">
                    <div className="font-bold text-xl">Enabled</div>
                    <ToggleSwitch checked={enabled} onChange={() => enable(!enabled)} />
                </div>
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Join Message Channel</div>
                    <Select onValueChange={val => setJoinChannel(val === "null" ? null : val)} value={joinChannel || "null"}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mod logs channel" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel className="-ml-3">Channels <hr /></SelectLabel>
                                <SelectItem value="null">No Channel</SelectItem>
                                {data.channels.filter(channel => channel.type === "text").map(channel => (
                                    <SelectItem key={channel.id} value={channel.id}>{channel.name}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Join Role</div>
                    <Select onValueChange={val => setJoinRole(val === "null" ? null : val)} value={joinRole || "null"}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mute Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel className="-ml-3">Available Roles <hr /></SelectLabel>
                                <SelectItem value="null">No Role</SelectItem>
                                {data.roles.filter(roles => roles.assignable).map(role => (
                                    <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Join Message Style</div>
                    <Select onValueChange={val => setJoinStyle(val as typeof joinStyle)} value={joinStyle}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mute Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="text">Plain Text <span className="text-muted">- Just the message, no embed.</span></SelectItem>
                                <SelectItem value="embed">Embed <span className="text-muted">- The message in a clean embed with the member's avatar.</span></SelectItem>
                                <SelectItem value="card">Banner Card <span className="text-muted">- An embed with a generated welcome image.</span></SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                {joinStyle !== "text" &&
                    <div className="flex justify-between w-full pr-10 my-4">
                        <div className="font-bold mb-1">Join Message Accent Color</div>
                        <input type="color" value={intToHex(accentColor ?? 5793266)} onChange={e => setAccentColor(parseInt(e.target.value.replace('#', ''), 16))} />

                    </div>
                }
                <div className="w-full my-4">
                    <div className="font-bold">Join Message</div>
                    <div className="text-muted">- Leave blank to send nothing when someone joins</div>
                    <div className="text-muted mb-2">- Placeholders: &nbsp;
                        <code className="bg-background p-1 rounded-sm">$member_mention</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$member_name</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$member_display_name</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$server_name</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$count</code> &nbsp;
                    </div>
                    <textarea
                        className="bg-background w-full rounded-md p-2"
                        placeholder="Welcome $member_mention to $server_name! You are member #$count."
                        onChange={(v) => setJoinMessage(v.target.value)}
                        value={joinMessage || ""}></textarea>
                </div>

                <hr />
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Leave Message Channel</div>
                    <Select onValueChange={val => setLeaveChannel(val === "null" ? null : val)} value={leaveChannel || "null"}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mod logs channel" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel className="-ml-3">Channels <hr /></SelectLabel>
                                <SelectItem value="null">No Channel</SelectItem>
                                {data.channels.filter(channel => channel.type === "text").map(channel => (
                                    <SelectItem key={channel.id} value={channel.id}>{channel.name}</SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full my-4">
                    <div className="font-bold mb-1">Leave Message Style</div>
                    <Select onValueChange={val => setLeaveStyle(val as typeof leaveStyle)} value={leaveStyle}>
                        <SelectTrigger>
                            <SelectValue placeholder="Mute Role" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                <SelectItem value="text">Plain Text <span className="text-muted">- Just the message, no embed.</span></SelectItem>
                                <SelectItem value="embed">Embed <span className="text-muted">- The message in a clean embed with the member's avatar.</span></SelectItem>
                                <SelectItem value="card">Banner Card <span className="text-muted">- An embed with a generated welcome image.</span></SelectItem>
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </div>
                <div className="w-full my-4">
                    <div className="font-bold">Leave Message</div>
                    <div className="text-muted">- Leave blank to send nothing when someone leaves</div>
                    <div className="text-muted mb-2">- Placeholders: &nbsp;
                        <code className="bg-background p-1 rounded-sm">$member_mention</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$member_name</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$member_display_name</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$server_name</code> &nbsp;
                        <code className="bg-background p-1 rounded-sm">$count</code> &nbsp;
                    </div>
                    <textarea
                        className="bg-background w-full rounded-md p-2"
                        placeholder="$member_name has left $server_name."
                        onChange={(v) => setLeaveMessage(v.target.value)}
                        value={leaveMessage || ""}></textarea>
                </div>

                {[leaveStyle, joinStyle].includes("card") && <div className="w-full my-4">
                    <div className="font-bold">Banner background</div>
                    <input
                        className="bg-background w-full rounded-md p-2"
                        onChange={(v) => setBannerUrl(v.target.value)}
                        placeholder="Leave blank to use automatically generated"
                        value={banner_url || ""} />
                </div>}
                <div className="flex justify-center">
                    <button
                        className="w-15 cursor-pointer bg-green-600 p-2 rounded-md disabled:bg-green-800 disabled:cursor-default"
                        disabled={!canSave}
                        onClick={save_changes}
                    >{saving ? "..." : "Save"}</button>
                </div>
            </div>
        </div>
    </>
}
