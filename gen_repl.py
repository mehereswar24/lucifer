import codecs

WORD_ART = [
    '███╗   ██╗███████╗██████╗ ████████╗██╗   ██╗███╗   ██╗███████╗',
    '████╗  ██║██╔════╝██╔══██╗╚══██╔══╝██║   ██║████╗  ██║██╔════╝',
    '██╔██╗ ██║█████╗  ██████╔╝   ██║   ██║   ██║██╔██╗ ██║█████╗  ',
    '██║╚██╗██║██╔══╝  ██╔═══╝    ██║   ██║   ██║██║╚██╗██║██╔══╝  ',
    '██║ ╚████║███████╗██║        ██║   ╚██████╔╝██║ ╚████║███████╗',
    '╚═╝  ╚═══╝╚══════╝╚═╝        ╚═╝    ╚═════╝ ╚═╝  ╚═══╝╚══════╝',
]

PLANET_ART = [
    '⠀⠀⠀⠀⠀⠀⠀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠈⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠖⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⣷⣶⣦⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣷⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣿⣿⣧⡀⠤⠤⣤⣤⣀⣀⣀⣀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣿⣿⣿⣇⠀⣦⣤⣤⣄⣈⡉⠉⠛⠛⠷⢶⠄⢠⣴⣦⡀⠀⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣿⣿⣿⣿⠀⠀⠀⠀⠉⠉⠛⠛⠷⣦⣀⠀⠀⢻⣿⣿⣿⡀⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣿⣿⣿⡏⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣹⡆⠀⠀⠈⠉⠘⡇⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣿⣿⡟⠁⠀⠀⢀⠀⢀⣀⣠⣤⡴⠾⠋⠀⠀⠀⢀⣠⡾⠃⠀⠀⠀',
    '⠀⣿⣿⣿⣿⣿⣿⠶⠶⠶⠀⠿⠃⠘⠉⠉⠀⠀⢀⣀⣤⣴⠾⠛⠉⠀⠀⠀⠀⠀',
    '⠀⣿⣿⣟⣉⣀⣀⣀⣀⣠⣤⣤⣤⣴⡶⠶⠿⠛⠛⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠛⠛⠋⠉⠉⠉⠉⠉⠉⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
    '⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
]

combined = []
for i in range(14):
    word = WORD_ART[i - 5] if 5 <= i <= 10 else " " * 62
    planet = PLANET_ART[i]
    combined.append(f"{word}   {planet}")

# Generate TUI banner replacement
tui_lines = []
tui_lines.append("const LOGO_ART = [")
for line in combined:
    tui_lines.append(f"  '{line}',")
tui_lines.append("]")
tui_lines.append("")
tui_lines.append("const LOGO_GRADIENT = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2] as const")

# Generate Python CLI banner replacement
py_lines = []
py_lines.append('NEPTUNE_AGENT_LOGO = r"""')
colors = ['[bold #FFFFFF]', '[bold #FFFFFF]', '[bold #FFFFFF]', '[bold #FFFFFF]', '[bold #FFFFFF]', '[bold #FFFFFF]', 
          '[bold #DDDDDD]', '[bold #DDDDDD]', '[bold #DDDDDD]', '[bold #DDDDDD]', 
          '[#AAAAAA]', '[#AAAAAA]', '[#AAAAAA]', '[#AAAAAA]']
for i, line in enumerate(combined):
    py_lines.append(f"{colors[i]}{line}[/]")
py_lines[-1] += '"""'

with codecs.open('tui_repl.txt', 'w', 'utf-8') as f:
    f.write('\n'.join(tui_lines))

with codecs.open('py_repl.txt', 'w', 'utf-8') as f:
    f.write('\n'.join(py_lines))
