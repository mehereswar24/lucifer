planet_art = """                                                                    ..;===+.
                                                                .:=iiiiii=+=
                                                             .=i))=;::+)i=+,
                                                          ,=i);)I)))I):=i=;
                                                       .=i==))))ii)))I:i++
                                                     +)+))iiiiiiii))I=i+:'
                                .,:;;++++++;:,.       )iii+:::;iii))+i='
                             .:;++=iiiiiiiiii=++;.    =::,,,:::=i));=+'
                           ,;+==ii)))))))))))ii==+;,      ,,,:=i))+=:
                         ,;+=ii))))))IIIIII))))ii===;.    ,,:=i)=i+
                        ;+=ii)))IIIIITIIIIII))))iiii=+,   ,:=));=,
                      ,+=i))IIIIIITTTTTITIIIIII)))I)i=+,,:+i)=i+
                     ,+i))IIIIIITTTTTTTTTTTTI))IIII))i=::i))i='
                    ,=i))IIIIITLLTTTTTTTTTTIITTTTIII)+;+i)+i`
                    =i))IIITTLTLTTTTTTTTTIITTLLTTTII+:i)ii:'
                   +i))IITTTLLLTTTTTTTTTTTTLLLTTTT+:i)))=,
                   =))ITTTTTTTTTTTLTTTTTTLLLLLLTi:=)IIiii;
                  .i)IIITTTTTTTTLTTTITLLLLLLLT);=)I)))))i;
                  :))IIITTTTTLTTTTTTLLHLLLLL);=)II)IIIIi=:
                  :i)IIITTTTTTTTTLLLHLLHLL)+=)II)ITTTI)i=
                  .i)IIITTTTITTLLLHHLLLL);=)II)ITTTTII)i+
                  =i)IIIIIITTLLLLLLHLL=:i)II)TTTTTTIII)i'
                +i)i)))IITTLLLLLLLLT=:i)II)TTTTLTTIII)i;
              +ii)i:)IITTLLTLLLLT=;+i)I)ITTTTLTTTII))i;
             =;)i=:,=)ITTTTLTTI=:i))I)TTTLLLTTTTTII)i;
           +i)ii::,  +)IIITI+:+i)I))TTTTLLTTTTTII))=,
         :=;)i=:,,    ,i++::i))I)ITTTTTTTTTTIIII)=+'
       .+ii)i=::,,   ,,::=i)))iIITTTTTTTTIIIII)=+
      ,==)ii=;:,,,,:::=ii)i)iIIIITIIITIIII))i+:'
     +=:))i==;:::;=iii)+)=  `:i)))IIIII)ii+'
   .+=:))iiiiiiii)))+ii;
  .+=;))iiiiii)));ii+
 .+=i:)))))))=+ii+
.;==i+::::=)i=;
,+==iiiiii+,
`+=+++;`"""

neptune_art = [
    "██╗     ██╗   ██╗ ██████╗██╗███████╗███████╗██████╗ ",
    "██║     ██║   ██║██╔════╝██║██╔════╝██╔════╝██╔══██╗",
    "██║     ██║   ██║██║     ██║█████╗  █████╗  ██████╔╝",
    "██║     ██║   ██║██║     ██║██╔══╝  ██╔══╝  ██╔══██╗",
    "███████╗╚██████╔╝╚██████╗██║██║     ███████╗██║  ██║",
    "╚══════╝ ╚═════╝  ╚═════╝╚═╝╚═╝     ╚══════╝╚═╝  ╚═╝"
]

lines = planet_art.split('\n')
for i in range(6):
    lines[i] = neptune_art[i] + lines[i][len(neptune_art[i]):]

with open('ui-tui/src/banner.ts', 'r', encoding='utf-8') as f:
    ts_content = f.read()

# I will just print the array for TS and the string for Python so I can copy them exactly.
ts_array = "const LOGO_ART = [\n"
for l in lines:
    # escape backslashes and quotes
    l = l.replace('\\', '\\\\').replace("'", "\\'")
    ts_array += f"  '{l}',\n"
ts_array += "]"

py_str = 'NEPTUNE_AGENT_LOGO = r"""'
for idx, l in enumerate(lines):
    color_idx = (idx // 6)
    hex_colors = ['#FFFFFF', '#DDDDDD', '#AAAAAA', '#888888', '#666666', '#444444', '#222222']
    color = hex_colors[min(color_idx, 6)]
    if idx == 0:
        py_str += f"[bold {color}]{l}[/]\n"
    else:
        py_str += f"[{color}]{l}[/]\n"
py_str += '"""'

with open('out_ts.txt', 'w', encoding='utf-8') as f:
    f.write(ts_array)

with open('out_py.txt', 'w', encoding='utf-8') as f:
    f.write(py_str)
