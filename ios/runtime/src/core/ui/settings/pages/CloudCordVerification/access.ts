export const MEMBERSHIP_GRACE_MS = 15 * 60 * 60 * 1000;

export type MembershipStatus = "member" | "nonmember" | "unknown";

export function getMembershipAccess(firstOpenedAt: number, now: number, membership: MembershipStatus) {
    const deadline = firstOpenedAt + MEMBERSHIP_GRACE_MS;
    if (membership === "member") return { status: "allowed", deadline } as const;
    if (now < deadline) return { status: "grace", deadline } as const;
    if (membership === "unknown") return { status: "check-required", deadline } as const;
    return { status: "join-required", deadline } as const;
}
