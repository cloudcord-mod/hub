import nim from "@assets/icons/cloudcord-nim.png";
import { React } from "@metro/common";
import { AccessibilityInfo, Animated, Image, Text, View } from "react-native";

export default function AddonsHero({ title, color = "#12253A", halo = "#1C3B56", compact = false }: {
    title: string;
    color?: string;
    halo?: string;
    compact?: boolean;
}) {
    const entrance = React.useRef(new Animated.Value(1)).current;
    React.useEffect(() => {
        let active = true;
        const animation = Animated.timing(entrance, { toValue: 1, duration: 240, useNativeDriver: true });
        void AccessibilityInfo.isReduceMotionEnabled?.().then(reduced => {
            if (!active || reduced) return;
            entrance.setValue(0);
            animation.start();
        }).catch(() => {});
        return () => { active = false; animation.stop(); };
    }, [entrance]);
    return <Animated.View style={{ opacity: entrance, overflow: "hidden", backgroundColor: color, borderRadius: 22, padding: 16, minHeight: compact ? 68 : 112,
                flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <View pointerEvents="none" style={{ position: "absolute", right: -30, top: -76,
                    width: 220, height: 220, borderRadius: 110, backgroundColor: halo }} />
                <Text style={{ color: "#DCEFFF", fontFamily: "serif", fontSize: compact ? 22 : 28, fontWeight: "700", flexShrink: 1 }}>{title}</Text>
                <Image accessibilityLabel="Nim, the CloudCord fox" source={{ uri: nim }}
                    style={{ width: compact ? 70 : 126, height: compact ? 46 : 106 }} resizeMode="contain" />
            </Animated.View>;
}
