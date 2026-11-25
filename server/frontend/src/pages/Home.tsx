import { useState, useEffect } from "react";
import type { CommandT } from "@/lib/types";
import { commandUsage, formatNumber, formatUptime } from "@/lib/utils";

export default function Home() {
    const [loading, setLoading] = useState(false);
    const [bot, setBot] = useState<{
        connected: boolean,
        telemetry: {
            latency_ms: number | null,
            uptime_sec?: number,
            guild_count?: number,
            user_count?: number
        }
    }>({ connected: false, telemetry: { latency_ms: null } });
    const [loadError, setLoadError] = useState('');
    const [commands, setCommands] = useState<{ ok: boolean, prefix: CommandT[], slash: CommandT[], default_prefix: '$' }>({ ok: false, prefix: [], slash: [], default_prefix: '$' });
    const [filteredCommands, setFilteredCommands] = useState<CommandT[]>([]);
    const [__, setCogs] = useState([]);
    const [_, setExtensions] = useState([]);
    const [selectedCommand, setSelectedCommand] = useState<CommandT>();
    const [lastUpdated, setLastUpdated] = useState('');
    const [commandType, setCommandType] = useState<'all' | 'prefix' | 'slash'>('all');
    const [query, setQuery] = useState('');

    useEffect(() => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = '/styles/Home.css';
        document.head.appendChild(link);

        return () => {
            document.head.removeChild(link);
        };
    }, []);

    async function refresh() {
        setLoading(true);
        setLoadError('');
        try {
            const response = await fetch('/api/v1/info', { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error(`The information endpoint returned ${response.status}.`);
            const data = await response.json();
            setBot(data.bot || { connected: false, telemetry: {} });
            setCommands(data.commands || { ok: false, prefix: [], slash: [], default_prefix: '$' });
            setCogs(data.cogs || []);
            setExtensions(data.extensions || []);
            setSelectedCommand(filteredCommands[0] || null);
            setLastUpdated(new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date()));
            if (!bot.connected && data.ipc?.error) setLoadError(`Bot connection unavailable: ${data.ipc.error}`);
        } catch (error) {
            setLoadError(error instanceof Error ? error.message : 'Could not load bot information.');
        } finally {
            setLoading(false);
        }
    }
    function allCommands() {
        return [
            ...commands.prefix.map((command) => ({ ...command, kind: 'prefix' })),
            ...commands.slash.map((command) => ({ ...command, kind: 'slash' })),
        ].sort((a, b) => a.name.localeCompare(b.name));
    }
    useEffect(() => {
        refresh();
    }, [])
    useEffect(() => {
        const needle = query.trim().toLowerCase();
        setFilteredCommands(allCommands().filter((command) => {
            if (commandType !== 'all' && command.kind !== commandType) return false;
            if (!needle) return true;
            return [command.name, command.description, command.help, command.cog, ...(command.aliases || [])]
                .filter(Boolean).join(' ').toLowerCase().includes(needle);
        }) as CommandT[])
    }, [commands, commandType, query])
    return <>
        <div id="parrot-app" className="page-shell">
            <div className="ticker" aria-hidden="true"><span>★ ★ ★ WELCOME TO THE PARROT HOMEPAGE ★ ★ ★ Now serving {formatNumber(bot.telemetry.guild_count!)} servers ★ Please
                bookmark this page ★ ★ ★</span></div>
            <nav className="topbar" aria-label="Main navigation">
                <a className="brand" href="/" aria-label="Parrot home"><span className="brand-mark" aria-hidden="true">P</span><span>Parrot.exe</span></a>
                <div className="topbar-actions">
                    <a className="nav-link" href="#commands">[ Commands ]</a>
                    <a className="nav-link" href="#extensions">[ Extensions ]</a>
                    <button className="button button-small" onClick={refresh} disabled={loading}>{loading ? 'Loading...' : 'Refresh'}</button>
                </div>
            </nav>

            <main>
                <section className="hero info-hero" aria-labelledby="hero-title">
                    <div className="hero-copy">
                        <div className="eyebrow"><span className={`status-dot${!bot.connected ? ' is-down' : ''}`}></span> Status: {bot.connected ? 'BOT CONNECTED' : 'BOT STATUS UNAVAILABLE'}</div>
                        <h1 id="hero-title">Welcome to<br /><span>Parrot!</span></h1>
                        <p className="hero-description"><span className="new-badge">NEW!</span> A modular Discord bot with tools for moderation, music, games, community and more. Browse
                            what is loaded and see the live bot status below.</p>
                        <div className="hero-actions">
                            <a className="button button-primary" href="#commands">Browse commands</a>
                            {lastUpdated && <span className="updated-label">Last updated{lastUpdated}</span>
                            }
                        </div>
                        {loadError &&
                            <p className="load-error">{loadError} <button className="link-button" onClick={refresh}>Try again</button></p>
                        }
                    </div>
                    <div className="hero-art" aria-label="Illustration of the Parrot mascot">
                        <div className="win parrot-card">
                            <div className="win-title"><span>parrot_live.bmp</span><span className={`card-live${!bot.connected ? ' offline' : ''}`}>{bot.connected ? 'ONLINE' : 'OFFLINE'
                            }</span></div>
                            <div className="win-body bird-stage"><span className="bird" aria-hidden="true">🦜</span></div>
                            <div className="card-caption"><strong>Good things happen together.</strong><span>Connected through bot &harr; server IPC.</span></div>
                        </div>
                    </div>
                </section>

                <div className="construction" aria-hidden="true">🚧 This page is always under construction 🚧</div>

                <section className="stats-grid" aria-label="Live bot statistics">
                    <article className="stat-card"><span className="stat-label">Servers</span><strong>{formatNumber(bot.telemetry.guild_count!)}</strong><small>Discord
                        communities</small></article>
                    <article className="stat-card"><span className="stat-label">Members</span><strong>{formatNumber(bot.telemetry.user_count!)}</strong><small>Across connected
                        servers</small></article>
                    <article className="stat-card"><span className="stat-label">Latency</span><strong>{bot.telemetry.latency_ms === null ? '—' : Math.round(bot.telemetry.latency_ms) + 'ms'}</strong><small>Discord gateway response</small></article>
                    <article className="stat-card"><span className="stat-label">Uptime</span><strong>{formatUptime(bot.telemetry.uptime_sec!)}</strong><small>Since last
                        restart</small></article>
                </section>

                <section className="section-block" id="commands">
                    <div className="section-heading">
                        <div>
                            <h2>Command Library</h2>
                            <p>Search prefix and slash commands, read what they do, and see how to use them.</p>
                        </div><span className="count-pill">{filteredCommands.length} commands</span>
                    </div>
                    <div className="command-toolbar">
                        <label className="search-box"><span>Search:</span><input type="search" placeholder="commands, descriptions, categories"
                            aria-label="Search commands" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
                        <div className="filter-tabs" role="group" aria-label="Filter command type">
                            <button className={commandType === 'all' ? "active" : ""} onClick={() => setCommandType('all')}>All</button>
                            <button className={commandType === 'prefix' ? "active" : ""} onClick={() => setCommandType('prefix')}>Prefix</button>
                            <button className={commandType === 'slash' ? "active" : ""} onClick={() => setCommandType('slash')}>Slash</button>
                        </div>
                    </div>
                    <div className="command-layout">
                        <div className="command-list">
                            {filteredCommands.map(command => (
                                <button className={`command-row${selectedCommand === command ? " selected" : ""}`} key={command.kind + command.name}
                                    onClick={() => setSelectedCommand(command)}>
                                    <span className={"command-symbol " + command.kind}>
                                        {command.kind === 'slash' ? '/' : '$'}</span>
                                    <span className="command-main">
                                        <strong>{command.name}</strong>
                                        <small>{command.description || 'No short description provided.'}</small>
                                    </span>
                                    <span className="command-category">{command.cog || 'General'}</span>
                                </button>
                            ))}
                            {!filteredCommands.length &&
                                <div className="empty-state"><strong>No matching commands</strong><span>Try a different search or filter.</span></div>
                            }
                        </div>
                        <aside className="command-detail win" aria-live="polite">
                            <div className="win-title"><span>Command Properties</span></div>
                            <div className="win-body">
                                {selectedCommand ? <>
                                    <span className="detail-kicker">{selectedCommand.kind === 'slash' ? 'Slash command' : 'Prefix command'} from {
                                        selectedCommand.cog || 'General'}</span>
                                    <h3><span>{selectedCommand.kind === 'slash' ? '/' : commands.default_prefix}</span>{selectedCommand.name}</h3>
                                    <p>{selectedCommand.help || selectedCommand.description || 'No detailed help is available for this command yet.'}</p>
                                    <div className="usage-block"><span>Usage:</span><code>{commandUsage(selectedCommand, commands.default_prefix)}</code></div>
                                    {selectedCommand.aliases && selectedCommand.aliases.length !== 0 && (
                                        <div className="alias-block">
                                            <span>Aliases:</span>
                                            {selectedCommand.aliases.map(alias => (
                                                <div><code key={alias}>{alias}</code>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    {selectedCommand.kind === 'prefix' &&
                                        <small className="prefix-note">Showing the default prefix. A server can have its own configured
                                            prefix.</small>
                                    }
                                </> :
                                    <div className="detail-empty"><strong>Select a command</strong><span>Its description, usage and aliases will appear here.</span></div>
                                }
                            </div>
                        </aside>
                    </div>
                    {!commands.ok &&
                        <p className="catalog-note">Command data is unavailable while the bot IPC connection is down.</p>
                    }
                </section>
            </main>

            <footer className="footer">
                <span className="footer-badge">Best viewed at 800x600</span>
                <span>Live information from your Discord bot.</span>
                <a href="#hero-title">Back to top ▲</a>
            </footer>
        </div>
    </>
}
