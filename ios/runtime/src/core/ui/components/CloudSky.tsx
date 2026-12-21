import { Image, StyleSheet, View } from "react-native";
import { findByStoreName } from "@metro";

export function lightSky() {
    try { return (findByStoreName("ThemeStore") as any)?.theme === "light"; }
    catch { return false; }
}

export function CloudSky() {
    const light = lightSky();
    return <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: light ? "#edf5ff" : "#101a2a" }]}>
        <Image accessible={false} resizeMode="cover" source={{ uri: "https://getcloudcord.com/cc-refresh/assets/soft-sky.webp" }}
            style={{ width: "100%", height: "100%" }} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: light ? "#e6f3ff82" : "#101d31ad" }]} />
    </View>;
}

export function skyPanel() {
    return { borderRadius: 22, padding: 16, borderWidth: 1,
        borderColor: lightSky() ? "#426b9b49" : "#b3d0fc36",
        backgroundColor: lightSky() ? "#f2f7ffed" : "#141f33db" };
}
