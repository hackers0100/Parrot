import { DiscordGuildIcon } from "@/components/Icons";
import { useAuthStore } from "@/hooks/useStore"
import { Route, Routes, useNavigate } from "react-router";
import GuildConfig from "./Guild";
import { ChevronRight } from "lucide-react";
import NotFound from "../404";

export default function Dashboard() {
    return <Routes>
        <Route path="/">
            <Route path="" element={<Index />} />
            <Route path="server/:id" element={<GuildConfig />} />
            <Route path="*" element={<NotFound />} />
        </Route>

    </Routes>
}
function Index() {
    const { guilds } = useAuthStore();
    const navigate = useNavigate();

    return <div className="min-h-screen min-w-full flex">
        <div className="w-full grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-2 items-center guilds">
            {guilds.sort((a, b) => {
                let scoreA = a.can_manage ? 2 : 0;
                let scoreB = b.can_manage ? 2 : 0;
                scoreA = scoreA + (a.bot_present ? 1 : 0);
                scoreB = scoreB + (b.bot_present ? 1 : 0);
                return scoreB - scoreA
            }).map(guild => {
                let able = (guild.can_manage && guild.bot_present);
                return (
                    <div
                        key={guild.id}
                        onClick={() => {
                            able && navigate('server/' + guild.id)
                        }}
                        className={`relative w-full h-20 bg-black border-2 border-gray-400 rounded-lg flex pl-2` + (able ? ` cursor-pointer hover:border-gray-100 hover:scale-102 transition-all duration-200` : '')}
                    >
                        <DiscordGuildIcon
                            name={guild.name}
                            id={guild.id}
                            icon_hash={guild.icon}
                        />
                        <div className="h-full items-center flex">
                            {guild.name}
                        </div>
                        {!able ? <>
                            <div className="absolute inset-0 rounded-lg bg-black opacity-50 pointer-events-none">
                            </div>
                            {(!guild.bot_present && guild.can_manage) &&
                                <button className="right-0 absolute p-2 items-center justify-center h-max m-3 rounded-md bg-blue-800 cursor-pointer z-999 hover:scale-102">Invite</button>
                            }
                        </> :
                            <div className="flex items-center">
                                <ChevronRight className="right-0 mr-2 absolute my-auto rounded-full bg-green-600" />
                            </div>
                        }
                    </div>
                )
            })}
        </div>
    </div>
}