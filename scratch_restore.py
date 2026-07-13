import re

caduceus = r'''
NEPTUNE_CADUCEUS = r"""[#111111].   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .[/]
[#222222]  .   .   .   .   .   .   .   .   .   .   .   .   .   .   .  [/]
[#333333].   .   .   .   .  .,+%%%+,.  .   .   .   .   .   .   .   .  [/]
[#444444]  .   .   .   . .:%XZDZUZ%C%:.  .   .   .   .   .   .   .    [/]
[#555555].   .   .   . .:%XKVUDWCUEMNUX%:. .   .   .   .   .   .   .  [/]
[#666666]  .   .   . .,:%X/D%OPUCCUDTEDZTW%:.  .   .   .   .   .   .  [/]
[#777777].   .   .  .,:%ZXRZUNNEUZ1RUDNPR%C%LZ:.   .   .   .   .   .  [/]
[#888888]  .   .   .,:%XZEMNUNP3CDCHVMBZT%F%&  .   .   .   .   .   .  [/]
[#999999].   .   ...,%:%UDITTLE3TEPUCCBT%U%XZR:.   .   .   .   .   .  [/]
[#AAAAAA]  .   . ..,%::%XZRTEMKUWBTTEZU%UZ%DZBZ. .   .   .   .   .    [/]
[#BBBBBB].   .   |..,%::%ZCXRGMJUREDUU36EHPX%TBZ%| .   .   .   .   .  [/]
[#CCCCCC]  .   . |..,%::%%ZZPULUTZUDEBUEMUZ%D%Z%:%|.   .   .   .   .  [/]
[#DDDDDD].   .   |.:N?`      `:%ZZZ%:      `%EB::%|.   .   .   .   .  [/]
[#EEEEEE]  .   . |             .:U3:          .6%::  .   .   .   .    [/]
[#FFFFFF].   .   |.           .:PX:            |M:|.   .   .   .   .  [/]
[#FFFFFF]  .   .  \:.         `%&:            .j%:   .   .   .   .    [/]
[#EEEEEE].   .   . \::%oss%::..   `BR:.   .:UN::..   .   .   .   .    [/]
[#DDDDDD]  .   .   .\::%::.       `%%%:%::%X%Z?`   .   .   .   .      [/]
[#CCCCCC].   .   .   \::..     .ZC%:::...%X%?`   .   .   .   .   .    [/]
[#BBBBBB]  .   .   .  \..  `&:::%UZFNUB%`.   .   .   .   .   .   .    [/]
[#AAAAAA].   .   .   .     .:%:%ZEIEZN`  ds %:`.   .   .   .   .   .  [/]
[#999999]  .   .   .   .   .::%UZEXZ4V`   .:%`   .   .   .   .   .    [/]
[#888888].   .   .   .    ..::.%.Y.FUZB:%::. .   .   .   .   .   .    [/]
[#777777]  .   .   .   .  .        `s,z`:%::.  .   .   .   .   .      [/]
[#666666].   .   .   .     ... .:::Y:T%%NBZ.?` .   .   .   .   .   .  [/]
[#555555]  .   .   .   .    ... :&:::%:%XXZ` .   .   .   .   .   .    [/]
[#444444].   .   .   .   .   .::%UUBZZV.CZ%` .   .   .   .   .   .    [/]
[#333333]  .   .   .   .   . ..::X3BUR%ZX%`.   .   .   .   .   .      [/]
[#222222].   .   .   .   .   . `::%&:?:ZUZY?`.   .   .   .   .   .    [/]
[#111111]  .   .   .   .   .   .   .   .   .   .   .   .   .   .   .  [/]
[#080808].   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .[/]"""
'''

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\neptune_cli\\banner.py', 'r', encoding='utf-8') as f:
    text = f.read()

# Fix the trailing backslash in the planet ring because \ [/] crashes Rich parser.
text = text.replace(r"\ [/]", r"\\ [/]")

# Add NEPTUNE_CADUCEUS if it's missing
if "NEPTUNE_CADUCEUS =" not in text:
    # Insert it right after NEPTUNE_AGENT_LOGO
    parts = text.split('"""', 1)
    if len(parts) > 1:
        parts2 = parts[1].split('"""', 1)
        if len(parts2) > 1:
            # We are after the first string literal (which should be NEPTUNE_AGENT_LOGO)
            text = parts[0] + '"""' + parts2[0] + '"""\n' + caduceus + parts2[1]

with open('C:\\Users\\Mehereswar\\Downloads\\hermes-agent-main\\hermes-agent-main\\neptune_cli\\banner.py', 'w', encoding='utf-8') as f:
    f.write(text)

