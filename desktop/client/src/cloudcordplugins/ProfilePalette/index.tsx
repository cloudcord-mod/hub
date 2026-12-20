import { copyWithToast } from "@utils/discord";
import definePlugin from "@utils/types";
import { Button, useState } from "@webpack/common";

export default definePlugin({
    name: "ProfilePalette",
    description: "Preview a profile gradient and copy both colors.",
    authors: [{ name: "CloudCord", id: 0n }],
    tags: ["Utility"],
    settingsAboutComponent: function Editor() {
        const [a, setA] = useState("#263b73");
        const [b, setB] = useState("#9382ff");
        return <div style={{ display: "grid", gap: 12 }}>
            <div style={{ height: 144, borderRadius: 16, background: `linear-gradient(${a}, ${b})` }} />
            <label>Primary <input type="color" value={a} onChange={e => setA(e.target.value)} /> {a}</label>
            <label>Accent <input type="color" value={b} onChange={e => setB(e.target.value)} /> {b}</label>
            <Button onClick={() => { setA(b); setB(a); }}>Swap colors</Button>
            <Button onClick={() => copyWithToast(a + " " + b)}>Copy colors</Button>
        </div>;
    }
});
