import nim from "@assets/icons/cloudcord-nim.png";
import { React } from "@metro/common";
import { AccessibilityInfo, Animated, Image, Text, View } from "react-native";

const pixelWords: Record<string, [number, number, string]> = {
    "CloudCord": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAABE0lEQVR42u3dwQ2DMAwAQKfKAt2h+0/UHToC/fNBUZwQ4O5XqRRKkBVbTihx4PvbtujweZfSc3zr+XvPR5+j8Wodn7OfP8aO/8stA84iAAECEPA8NTuH3x+//9yak++/31sTIG5dQ8p+/jADAgQgAAEIuIma3bdx9Rw7u8bUWrMY3TfTez2r9w3N7jvLvp7W+5HdJzd7/M2AACkYIAABxGl9QKHvJDWHX70PZbW1W8a/7fdH17xGj78ZECAFAwQggFADAuLu+xuZAQECECAAAUxTj9aWtPYdZPcVEI+qaXj+zIAABCBAAAIYoqz2XqbRa4lm74fy9P9/tfeCXW0/oFh8PyzvBQOkYAACEAAAAAAA0/wBSVG/LlaDd/4AAAAASUVORK5CYII="
    ],
    "Add-ons": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA3UlEQVR42u3bwQ3DIAwAQKi6QHfo/hN1h4yQ/vNBiBCb5O5XqYoDkoUtk1oaftu+lw7fT60lUOt9Z79fdHzW8rIFIAFBAgLXeo/2MMf/H3/recAJCBIQkICQRj17bjX6vN65Y6/s8aOdvf7V9vvq9TsBQQkKEhAowXPA1e9u9tbw0fGje6LZ6x+dC8+OH3131wkISlCQgEC2HnB2T4LvBTPtd6uHNAcEJSggAeHuPWD0XTpYqQfvnUM6AUEJChIQeNpd0NlzmOzxnz4HKzf7/tEcEJSggAQEAAAASOIPeMCS96/THi0AAAAASUVORK5CYII="
    ],
    "Plugins": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA5UlEQVR42u3cwQ2DMAwFUIK6QHdg/4nYoSPQew9FwRic9r1bDxUNxYq/HNHW17ZNiZZna5Hv9/6+6PWI/R/uf5/ZLQAFCAoQuFY7u6fPzggyCHZAQAGCAgQOe0zmWqUycLW5bPYcdvT1Rq9vBwQtKChAQAaUQStnmOzMdvb6Pz/3rid7rmwHBC0oKECgWgaM9vzOZlLZXibMfv7tgKAFBQUIVMuAMtzYGYR732G0N4e0A4IWFBQg8O9nQaOZp/dsX7UMdvV7VO++/6M/b+aAoAUFFCAMxozvxzKwOa4dEFCAoACBL96uB4ds9GystgAAAABJRU5ErkJggg=="
    ],
    "Themes": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAAxklEQVR42u3bywmAMAwA0FZcwB3cfyJ3cAS99yKlP7XvncUYISSxGEPiOK8rNLRvMebES6+HmhavAAUACgDms+bO3GZ2dABQAKAA4F87wNuUnkvk7iS1z0FKd6rW8UfnPzq+DoARCBQATCjWnslrz3yt7/e2+KXP9/X8e58r6QAYgUABQHAOQOfv9LPn/7QTtD4H0gEwAoECADsA/m8Ym39pvKcdIr2/DoARCBQA2AHMuL2/Q8+e/+j/IXQAjECgAAAAAODnbowxeHgZoGzXAAAAAElFTkSuQmCC"
    ],
    "Fonts": [
        160,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAKAAAAAgCAYAAACVf3P1AAAAuUlEQVR42u3bwQ2DMAwAQAexADuw/0TswAjw54MgIQZx9+sHqmDZrl3Ksm5bdDRPpQS3nT2vr53v4JEiABGAkGHUsyEDIgBBAKIHjJfPuaLx3PHpOejVHrr2+9TOCXufvwyIEowAhBQluwdqvdu8er3s+2fvgrN3yzIgSjACEMIumO7OeuLa3wjmgCjBIACxC+Z7PWFUzimPn4/XlwFRghGA8M8eMHsOFd4zTv0vgAyIEowABAAA6GIHHwNUeM3YlhAAAAAASUVORK5CYII="
    ],
    "Community": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAAA/klEQVR42u3dQQ6DIBAF0KHxAr1D73+i3qFHsHuThhhwEPrerhuIRX8Yglii4v3Z92jwepYSsIja83D1/T66/94ebilAAAECCCBL6V1jrlajQliDMgMClGAAAgiYX7lbTdm676j3mtW/9392/M+2N/r6e9+P2f21/h+jx98MCFCCAQIIIM0Wi+1rOLZ3/F1rr7VGnr3/u8ke/7uvWdkHBCCAAAEEIIAAAQQggAABBPDD1nsfifOAIKbdZ1V7/s2AACUYgAACYpl3wXrXhK3vPvku2dprADHZmcux+JnN2ecZmQEBSjBAAAHEsO+CAeG7Y5GzpmQGBCjBAAEEkOYLdYiznjU3+RwAAAAASUVORK5CYII="
    ],
    "plugins": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA6UlEQVR42u3cwQ3CMAwFUAexADuw/0Ts0BHKteKCojSJ0753Q0JFJLXiL1ctkdxn2/ea779fpQTT9sP613lYAlCAoACBsYoMAk5AUICAAoTbeNbO2Wplz2RnZ8rW62Xbj95z2NX/b+vvOwFBCwoKEBidAXv30L+fzenmZtDWDNM7s42+/2bPlZ2AoAUFBQhky4BwZf8yYWvmNQcELSigAGG1DNi7B5ZB+mYQxt6vtXNIJyBoQUEBAqs/CxqD3wPa+mxltgx2dgbJvv6x2HtnzQFBCwooQFhc8Z7NiCtnEvvnBAQUIChA4OALuvCLbDmM4EoAAAAASUVORK5CYII="
    ],
    "Import": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAA10lEQVR42u3czRGCMBAG0I1jA/Zg/xXZgyXAPRcmml/y3tkBRvlmN2QxRebzPY5o6P1KKeBHV/dn6f318JWyMwFAAGBXz9IeqnYPBioACAAIAIxdA8Rkz3Wj8b7DbPseta+n9vnz45Veb+vfo/T6VQC0QCAAsKE0ehYjP15pj9n787176Nbn/7cH773vYxYItEAgABDL7wOwlrvNeqkAaIFAAMAagKg8m+L9CBUABAAEAGZfA/Sex47Nn3tfzQZZg6gAIAAgABCD3wcI/zWJCgACAAIAKzsB1z1of9Lp+gwAAAAASUVORK5CYII="
    ],
    "plugin": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAA00lEQVR42u3czQ3CMAwG0BixADuw/0TswAjtnVtk8tP6vRsSQiLpJzsuNNrmPt/j6Hn/+xXRWLYfV1v/hy2lMgFAAKCq0IOiAoAAgABAKc/eOXuv3Xvyf58psp+3236Mvg+z+vuqAGiBQACg4hlgdE/3+9qcfu0ZJNtDj+7ZZ19/KgBaIBAAEAAQABAAEABoxe8DZOe+5v65OfvsubsKAAIAAgDOALN7+GzP2/vbmt168Ox6j16/u/1nWwVACwQCAAWF5+y0Sz8L1X0YFQAEAAQAOp0qV29qYy+QtwAAAABJRU5ErkJggg=="
    ],
    "theme": [
        160,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAKAAAAAgCAYAAACVf3P1AAAArklEQVR42u3bwQmEMBAF0ERswB7svyJ7sAS95yCEaDLB964LZkc+k2GWzanScV7X0+f7lvPI5zGXxStAABFAEEAEEAQQAYQecu1erlW51+t9XmrcS759/t/r1wFxBSOAEGMGnP234NrnRTu/9fvNVr8OiCsYAYQhVq+g715M/TogrmAQQMyA8f39Pylf168D4gpGAMEMGGHGKfderXuw6DPk6Pp1QFzBCCAAAEAXNzEGXDyiWHjNAAAAAElFTkSuQmCC"
    ],
    "add-on": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAAr0lEQVR42u3b0Q2AIAwFwGJcwB3cfyJ3cATcQEOCoHD360cTzAtYS4rBHGfOd8/3LaWR61NmsQQIAAgACAAIAAgACACMbY3CPnap0r537fpRuY8/utbv/+31fqpvB8ARCAQAJpR6z8LUnp35W/3eZ+LZ198OgCMQCACE/wDT98F7c1/ADgACAAIAb38DtO7Dgh0ABAAEAOJTs0C957Nnrx/uA5gFAkcgEAAAAACo5wJQgmeXQ6zzdgAAAABJRU5ErkJggg=="
    ]
};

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
                <View accessible accessibilityLabel={title} accessibilityRole="header"
                    style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                    {title.split(" ").map((word, index) => {
                        const pixel = pixelWords[word];
                        const scale = compact ? 0.65 : 0.8;
                        return pixel ? <Image key={index} source={{ uri: "data:image/png;base64," + pixel[2] }}
                            resizeMode="contain" style={{ width: pixel[0] * scale, height: pixel[1] * scale, maxWidth: "100%" }} />
                            : <Text key={index} style={{ color: "#DCEFFF", fontSize: 26, fontWeight: "700" }}>{word}</Text>;
                    })}
                </View>
                <Image accessibilityLabel="Nim, the CloudCord fox" source={{ uri: nim }}
                    style={{ width: compact ? 70 : 126, height: compact ? 46 : 106 }} resizeMode="contain" />
            </Animated.View>;
}
