import re

with open('out_ts.txt', 'r', encoding='utf-8') as f:
    ts_array = f.read()

with open('out_py.txt', 'r', encoding='utf-8') as f:
    py_str = f.read()

# Edit ui-tui/src/banner.ts
with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\ui-tui\\src\\banner.ts', 'r', encoding='utf-8') as f:
    ts_content = f.read()

ts_content = re.sub(r'const LOGO_ART = \[[^\]]+\]', ts_array, ts_content)

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\ui-tui\\src\\banner.ts', 'w', encoding='utf-8') as f:
    f.write(ts_content)

# Edit neptune_cli/banner.py
with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\neptune_cli\\banner.py', 'r', encoding='utf-8') as f:
    py_content = f.read()

py_content = re.sub(r'NEPTUNE_AGENT_LOGO = r"""\[bold #FFFFFF\].*?\]"""', py_str, py_content, flags=re.DOTALL)

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\neptune_cli\\banner.py', 'w', encoding='utf-8') as f:
    f.write(py_content)
