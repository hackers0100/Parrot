import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

export default function GuildConfig() {
    const location = useLocation();
    const pathParts = location.pathname.split("/").filter(Boolean).slice(1);
    const [saving, setSaving] = useState(false);
    const [prefix, setPrefix] = useState("");
    const guild_id = pathParts[1];
    const [data, setData] = useState<any>({});

    async function get_config() {
        const res = await fetch("/api/v1/guilds/" + guild_id + "/config");
        const data = (await res.json())["data"];
        setPrefix(data.command_prefix);
        setData(data);
    }
    async function update_prefix() {
        setSaving(true);
        const r = (await (await fetch("/api/v1/guilds/" + pathParts[1] + "/config/prefix", {
            method: "post", body: JSON.stringify({
                command_prefix: prefix
            })
        })).json()).data;
        if (!r?.success) alert("Failed to update the prefix: " + r.message);
        else alert("Succesfully changed the prefix!")
        await get_config();
        setSaving(false);
    }
    useEffect(() => { get_config() }, []);
    return <>
        <div className="flex flex-col w-full">
            <div className="w-full m-2 p-2">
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
                        className="cursor-pointer bg-green-600 p-2 rounded-md disabled:bg-green-800 disabled:cursor-default"
                        disabled={!prefix || saving || prefix === data?.command_prefix }
                        onClick={update_prefix}
                    >{saving ? "..." : "Save"}</button>
                </div>
            </div>
        </div>
        {JSON.stringify(pathParts)}</>
}