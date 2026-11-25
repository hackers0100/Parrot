const getGuildAcronym = (name: string) => {
    if (!name) return '';
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .substring(0, 3)
        .toUpperCase();
};

const getDiscordColor = (name: string) => {
    const colors = [
        '#5865F2', // Discord Blurple
        '#4F545C', // Gray
        '#3BA55D', // Green
        '#FAA81A', // Yellow
        '#ED4245', // Red
        '#EB459E'  // Pink
    ];

    if (!name) return colors[0];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    const index = Math.abs(hash) % colors.length;
    return colors[index];
};

export const DiscordGuildIcon = ({ name, id, icon_hash }: { name: string, id?: string | null, icon_hash?: string | null }) => {
    const iconUrl = (icon_hash && id) ? `https://cdn.discordapp.com/icons/${id}/${icon_hash}.png` : null;
    if (iconUrl) {
        return (
            <img
                src={iconUrl}
                alt={name}
                className="rounded-full object-cover m-2"
            />
        );
    }

    const acronym = getGuildAcronym(name);
    const backgroundColor = getDiscordColor(name);

    return (
        <div
            style={{
                backgroundColor: backgroundColor
            }}
            className="rounded-full m-2 w-15 h-15 text-white flex items-center justify-center font-sans font-bold select-none uppercase"
        >
            {acronym}
        </div>
    );
};