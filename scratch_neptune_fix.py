import re

neptune_art = [
    "███╗   ██╗███████╗██████╗ ████████╗██╗   ██╗███╗   ██╗███████╗           _..._      ",
    "████╗  ██║██╔════╝██╔══██╗╚══██╔══╝██║   ██║████╗  ██║██╔════╝         .'     `.    ",
    "██╔██╗ ██║█████╗  ██████╔╝   ██║   ██║   ██║██╔██╗ ██║█████╗        _.-:       _`-. ",
    "██║╚██╗██║██╔══╝  ██╔═══╝    ██║   ██║   ██║██║╚██╗██║██╔══╝      .'   `--...-'    \\\\",
    "██║ ╚████║███████╗██║        ██║   ╚██████╔╝██║ ╚████║███████╗     `---...___   _.-'",
    "╚═╝  ╚═══╝╚══════╝╚═╝        ╚═╝    ╚═════╝ ╚═╝  ╚═══╝╚══════╝               `--'   "
]

new_ts_array = "const LOGO_ART = [\n"
for l in neptune_art:
    # Escape single quotes and backslashes for JS literal
    l_escaped = l.replace('\\', '\\\\').replace("'", "\\'")
    new_ts_array += f"  '{l_escaped}',\n"
new_ts_array += "]"

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\ui-tui\\src\\banner.ts', 'r', encoding='utf-8') as f:
    ts_content = f.read()

ts_content = re.sub(r'const LOGO_ART = \[[^\]]+\]', new_ts_array, ts_content)

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\ui-tui\\src\\banner.ts', 'w', encoding='utf-8') as f:
    f.write(ts_content)
