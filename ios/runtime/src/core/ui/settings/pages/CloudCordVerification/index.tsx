import { awaitStorage } from "@core/vendetta/storage";
import { settings } from "@lib/api/settings";
import { Alert, Linking } from "react-native";

export async function initializeCloudCordVerification() {
    await awaitStorage(settings);
    if (settings.cloudcordMembershipPreviewOpenedAt) return;
    settings.cloudcordMembershipPreviewOpenedAt = Date.now();
    Alert.alert(
        "Join the CloudCord server",
        "In 15 hours, you’ll need to be a member of the CloudCord Discord server to use CloudCord. Want to join now?",
        [
            { text: "Later", style: "cancel" },
            { text: "Join now", onPress: () => {
                void Linking.openURL("https://discord.gg/EBEZJ84zBT").catch(() => {
                    Alert.alert("Could not open the invite", "Visit discord.gg/EBEZJ84zBT to join.");
                });
            } }
        ]
    );
}
