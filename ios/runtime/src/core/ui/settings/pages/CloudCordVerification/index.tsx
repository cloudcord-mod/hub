import { showConfirmationAlert } from "@core/vendetta/alerts";
import { awaitStorage } from "@core/vendetta/storage";
import { settings } from "@lib/api/settings";
import { Alert, AppState, Linking } from "react-native";

const origin = "https://getcloudcord.com";
const graceMs = 15 * 60 * 60_000;
let initialized = false;
let checking = false;
let warned = false;
let ticket: { id: string; proof: string } | undefined;

async function join() {
    try {
        const response = await fetch(origin + "/api/cloudcord/join/start", { method: "POST" });
        if (!response.ok) throw new Error();
        const result = await response.json();
        ticket = result;
        await Linking.openURL(origin + "/join-cloudcord?ticket=" + encodeURIComponent(result.id));
    } catch {
        Alert.alert("Could not start verification", "Try again when CloudCord is back online.");
    }
}

async function checkMembership() {
    if (checking) return;
    checking = true;
    try {
        if (ticket) {
            const response = await fetch(origin + "/api/cloudcord/join/status/" + encodeURIComponent(ticket.id), {
                headers: { Authorization: "Bearer " + ticket.proof }
            });
            if (response.status === 404) ticket = undefined;
            if (response.ok) {
                const result = await response.json();
                if (result.status !== "complete") return;
                settings.cloudcordServerMembershipToken = result.deviceToken;
                ticket = undefined;
            }
        }
        const token = settings.cloudcordServerMembershipToken;
        if (token) {
            const response = await fetch(origin + "/api/cloudcord/server-membership", { headers: { Authorization: "Bearer " + token } });
            if (response.status !== 401 && !response.ok) return;
            if (response.ok && (await response.json()).member !== false) return;
        }
        if (warned) return;
        const firstOpen = settings.cloudcordMembershipPreviewOpenedAt ||= Date.now();
        const content = Date.now() - firstOpen >= graceMs
            ? "Your 15-hour grace period has ended. Join or verify your membership through Discord."
            : "CloudCord has a 15-hour grace period. Continue to Discord to authorize joining the official server.";
        try {
            showConfirmationAlert({
                title: "Join CloudCord",
                content,
                confirmText: "Join now",
                confirmColor: "#1c4166",
                cancelText: "Later",
                onConfirm: () => void join()
            });
        } catch {
            Alert.alert("Join CloudCord", content, [{ text: "Later", style: "cancel" }, { text: "Join now", onPress: () => void join() }]);
        }
        warned = true;
    } catch {
        // A network failure does not establish that the account left the server.
    } finally {
        checking = false;
    }
}

export async function initializeCloudCordVerification() {
    await awaitStorage(settings);
    if (initialized) return;
    initialized = true;
    const checkOnOpen = () => {
        void checkMembership();
        setTimeout(() => { if (AppState.currentState === "active") void checkMembership(); }, 5000);
    };
    AppState.addEventListener("change", state => {
        if (state === "active") checkOnOpen();
    });
    checkOnOpen();
}
