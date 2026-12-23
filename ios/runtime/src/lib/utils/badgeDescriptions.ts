const previews = [
    [11, "early", "Subscribed to Nitro before October 11, 2018."],
    [2, "partner", "Owner of a Discord Partner server."],
    [4, "hypesquad", "Member of HypeSquad Events."],
    [8, "bug1", "Recognized for reporting bugs to Discord."],
    [9, "bug2", "Recognized for exceptional bug reporting."],
    [null, "active", "Recognized for developing an active Discord app."],
    [5, "bravery", "Member of HypeSquad House Bravery."],
    [6, "brilliance", "Member of HypeSquad House Brilliance."],
    [7, "balance", "Member of HypeSquad House Balance."],
    [14, "quest", "Completed a Discord Quest."],
    [22, "staff", "For members of the Discord team."],
    [10, "vdev", "Recognizes early verified bot developers."],
    [3, "mod", "For alumni of Discord’s moderator programs."],
] as const;

type BadgeEntry = { badge_id?: number | string; description?: unknown; is_earnable?: unknown };
export const badgeDescriptionPreviews: Readonly<Record<string, string>> = Object.fromEntries(
    previews.map(([, key, text]) => [key, text])
);
const nativeBadgePreviews = new Map<number, string>();
for (const [id, , text] of previews) {
    if (id !== null) nativeBadgePreviews.set(id, text);
}

export function badgeDescriptionPreview(badgeId: number) {
    const text = nativeBadgePreviews.get(badgeId);
    return text ? `Cosmetic badge\n${text}` : undefined;
}

function hasDescription(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export function createBadgeDescriptionCache() {
    let viewerId: string | null = null;
    const users = new Map<string, Map<number, string>>();
    const catalogEarnability = new Map<number, boolean>();

    return {
        remember(viewer: string | null, target: string, badges: readonly (BadgeEntry | null | undefined)[]) {
            if (viewer !== viewerId) {
                viewerId = viewer;
                users.clear();
                catalogEarnability.clear();
            }
            if (!viewer || !target) return;
            const details = users.get(target) ?? new Map<number, string>();
            for (const badge of badges) {
                const id = Number(badge?.badge_id);
                if (!badge || !Number.isSafeInteger(id) || id < 1) continue;
                const description = hasDescription(badge.description) ? badge.description : undefined;
                const earnable = typeof badge.is_earnable === "boolean" ? badge.is_earnable : undefined;
                // Earnability is badge catalog metadata. Descriptions can be profile-specific.
                if (earnable !== undefined) catalogEarnability.set(id, earnable);
                if (description !== undefined) details.set(id, description);
            }
            if (!details.size) return;
            users.delete(target);
            users.set(target, details);
            if (users.size > 100) users.delete(users.keys().next().value!);
        },

        restore<T extends BadgeEntry | null | undefined>(viewer: string | null, target: string, badge: T): T {
            if (!badge) return badge;
            const id = Number(badge.badge_id);
            if (!Number.isSafeInteger(id) || id < 1) return badge;
            const activeViewer = viewer === viewerId;
            const cached = activeViewer ? users.get(target)?.get(id) : undefined;
            // A blank viewer description can hide valid text on the viewed badge.
            const description = hasDescription(badge.description) ? badge.description : cached;
            // Discord's Legacy label and action button look up a numeric catalog ID.
            // Its Legacy label also needs the original catalog earnability.
            const earnable = typeof badge.is_earnable === "boolean" ? badge.is_earnable
                : activeViewer ? catalogEarnability.get(id) : undefined;
            const hasEarnable = earnable !== undefined && earnable !== badge.is_earnable;
            if (id === badge.badge_id && description === badge.description && !hasEarnable) return badge;
            return { ...badge, badge_id: id, description, ...(hasEarnable ? { is_earnable: earnable } : {}) };
        },
    };
}
