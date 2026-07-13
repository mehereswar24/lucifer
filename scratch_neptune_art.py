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
    # TS string literal
    new_ts_array += f"  '{l}',\n"
new_ts_array += "]"

new_py_str = r'''NEPTUNE_AGENT_LOGO = r"""[bold #FFFFFF]███╗   ██╗███████╗██████╗ ████████╗██╗   ██╗███╗   ██╗███████╗           _..._      [/]
[bold #DDDDDD]████╗  ██║██╔════╝██╔══██╗╚══██╔══╝██║   ██║████╗  ██║██╔════╝         .'     `.    [/]
[#AAAAAA]██╔██╗ ██║█████╗  ██████╔╝   ██║   ██║   ██║██╔██╗ ██║█████╗        _.-:       _`-. [/]
[#AAAAAA]██║╚██╗██║██╔══╝  ██╔═══╝    ██║   ██║   ██║██║╚██╗██║██╔══╝      .'   `--...-'    \ [/]
[#777777]██║ ╚████║███████╗██║        ██║   ╚██████╔╝██║ ╚████║███████╗     `---...___   _.-'[/]
[#777777]╚═╝  ╚═══╝╚══════╝╚═╝        ╚═╝    ╚═════╝ ╚═╝  ╚═══╝╚══════╝               `--'   [/]"""'''

# Edit ui-tui/src/banner.ts
with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\ui-tui\\src\\banner.ts', 'r', encoding='utf-8') as f:
    ts_content = f.read()

ts_content = re.sub(r'const LOGO_ART = \[[^\]]+\]', new_ts_array, ts_content)

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\ui-tui\\src\\banner.ts', 'w', encoding='utf-8') as f:
    f.write(ts_content)

# Edit neptune_cli/banner.py
with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\neptune_cli\\banner.py', 'r', encoding='utf-8') as f:
    py_content = f.read()

py_content = re.sub(r'NEPTUNE_AGENT_LOGO = r"""\[bold #FFFFFF\].*?\]"""', new_py_str, py_content, flags=re.DOTALL)

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\neptune_cli\\banner.py', 'w', encoding='utf-8') as f:
    f.write(py_content)
