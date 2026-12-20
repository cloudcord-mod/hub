import { copyWithToast } from "@utils/discord";
import definePlugin from "@utils/types";
import { Button, useState } from "@webpack/common";

export default definePlugin({
    name: "BioStudio",
    description: "Format a profile bio and check the character count before copying.",
    authors: [{ name: "CloudCord", id: 0n }],
    tags: ["Utility"],
    settingsAboutComponent: function Editor() {
        const [bio, setBio] = useState("");
        const [prefix, setPrefix] = useState("");
        const formatted = bio.split("\n").map(line => line.trim() ? prefix + line.trim() : "").join("\n").trim();
        const count = Array.from(formatted).length;
        return <div style={{ display: "grid", gap: 12 }}>
            <textarea rows={5} aria-label="Profile bio" placeholder="Write your bio here" value={bio} onChange={e => setBio(e.target.value)} />
            <select aria-label="Line decoration" value={prefix} onChange={e => setPrefix(e.target.value)}>
                {["", "✦ ", "› ", "♡ "].map(mark => <option key={mark} value={mark}>{mark || "Plain text"}</option>)}
            </select>
            <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{formatted}</div>
            <span>{count} / 190</span>
            <Button disabled={!count || count > 190} onClick={() => copyWithToast(formatted)}>Copy bio</Button>
        </div>;
    }
});
