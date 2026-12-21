from pathlib import Path
from collections import defaultdict
import re, subprocess, json, os

root = Path(__file__).resolve().parents[1]
os.chdir(root)
groups = defaultdict(list)
files = subprocess.check_output(["git","ls-files","-z"],text=True).split("\0")
def slug(s):
    return re.sub("[^a-z0-9_-]+","-",s.lower()).strip("-")[:70] or "unknown"

def category(name):
    for key, pattern in [
        ("larp","fake|profile|badge|orbs|spoof|roleplay|decoration|nameplate"),
        ("appearance","amoled|theme|font|color|style|background|css|appearance"),
        ("privacy","privacy|tracking|notrack|block|hidden"),
        ("media","image|video|audio|gif|stream|voice|media|spotify"),
        ("chat","message|chat|reply|ping|emote|emoji|reaction"),
        ("servers","guild|server|channel|member"),
        ("tools","sync|diagnostic|recover|setting|botcord")]:
        if re.search(pattern,name,re.I):return key
    return "utilities"

def add(platform,name,author,kind,source,cat=""):
    c=category(name)
    if c=="utilities" and cat:c=slug(cat)
    groups[(platform,c,slug(author),kind)].append((name,author,source))

catalog=Path("desktop/client/src/utils/cxCatalog.ts").read_text(encoding="utf8")
imports=dict(re.findall(r'import (\w+) from "(?:\.\./)+(examples/[^"]+\.cx)"',catalog))
for line in catalog.split("    plugins: [")[1].split("    themes: [")[0].splitlines():
    m=re.search(r'name: "([^"]+)", source: (\w+)',line)
    if not m:continue
    name,key=m.groups()
    path=imports[key]
    text=Path(path).read_text(encoding="utf8")
    author=re.search(r'^\s*(?:#|//)?\s*@?author[: ]+([^\r\n]+)',text,re.I|re.M)
    cat=re.search(r'categories: \["([^"]+)"',line)
    for platform in ["mobile","desktop"]:
        if ("mobileOnly: true" if platform=="desktop" else "desktopOnly: true") in line:continue
        add(platform,name,author[1].strip('" ') if author else "Unknown","cx",path,cat[1] if cat else "")
for path in files:
    m=re.fullmatch(r'desktop/client/src/(?:cloudcord|endcord|equi?cord|sincord)?plugins/([^_/][^/]*)(?:/index)?\.tsx?',path)
    mobile=re.fullmatch(r'ios/runtime/src/core/plugins/([^_/][^/]*)/index\.tsx?',path)
    if not (m or mobile):continue
    src=Path(path).read_text(encoding="utf8")
    name=re.search(r'\bname:\s*["\x60]([^"\x60\n]+)["\x60]',src)
    authors=re.search(r'authors:\s*\[([^\]]+)\]',src)
    credits=re.findall(r'(?:Devs\.|name:\s*")([\w.-]+)',authors[1]) if authors else []
    add("desktop" if m else "mobile",name[1] if name else (m or mobile)[1],", ".join(credits) or "Unknown","regular",path)
page="ios/runtime/src/core/ui/settings/pages/Plugins/index.tsx"
for n,line in enumerate(Path(page).read_text(encoding="utf8").splitlines(),1):
    m=re.match(r'  \{ name: "([^"]+)"',line)
    if m:
        author=re.search(r'author: "([^"]+)"',line)
        add("mobile",m[1],author[1] if author else "CloudCord","regular",page+"#L"+str(n))
for path in files:
    if re.fullmatch(r'ios/cloudcord-official-plugins/builds/[^/]+/manifest.json',path):
        data=json.loads(Path(path).read_text(encoding="utf8"))
        add("mobile",data.get("name") or Path(path).parent.name,"CloudCord","regular",str(Path(path).parent.as_posix()))
for parts, rows in sorted(groups.items()):
    folder=Path("plugins",*parts)
    folder.mkdir(parents=True,exist_ok=True)
    links=[]
    for name,author,source in sorted(rows):
        assert Path(source.split("#")[0]).exists(),source
        links.append(f"- [{name}](../../../../../{source.replace(' ','%20')}) · {author}")
    (folder/"README.md").write_text("# "+" / ".join(parts)+"\n\n"+"\n".join(links)+"\n",encoding="utf8")
for platform in ["desktop","mobile"]:
    print(platform, {k:sum(len(rows) for parts,rows in groups.items() if parts[0]==platform and parts[-1]==k) for k in ["regular","cx"]})
