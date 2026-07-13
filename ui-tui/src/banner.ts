import type { ThemeColors } from './theme.js'

const RICH_RE = /\[(?:bold\s+)?(?:dim\s+)?(#(?:[0-9a-fA-F]{3,8}))\]([\s\S]*?)(\[\/\])/g

export function parseRichMarkup(markup: string): Line[] {
  const lines: Line[] = []

  for (const raw of markup.split('\n')) {
    const trimmed = raw.trimEnd()

    if (!trimmed) {
      lines.push(['', ' '])

      continue
    }

    const matches = [...trimmed.matchAll(RICH_RE)]

    if (!matches.length) {
      lines.push(['', trimmed])

      continue
    }

    let cursor = 0

    for (const m of matches) {
      const before = trimmed.slice(cursor, m.index)

      if (before) {
        lines.push(['', before])
      }

      lines.push([m[1]!, m[2]!])
      cursor = m.index! + m[0].length
    }

    if (cursor < trimmed.length) {
      lines.push(['', trimmed.slice(cursor)])
    }
  }

  return lines
}

const LOGO_ART = [
  '                                                                 ⠀⠀⠀⠀⠀⠀⠀⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '                                                                 ⠀⠀⠀⠀⠀⠀⠈⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠖⠀⠀⠀⠀⠀',
  '                                                                 ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⢠⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '                                                                 ⠀⣷⣶⣦⣀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '                                                                 ⠀⣿⣿⣿⣿⣷⣄⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '███╗   ██╗███████╗██████╗ ████████╗██╗   ██╗███╗   ██╗███████╗   ⠀⣿⣿⣿⣿⣿⣿⣧⡀⠤⠤⣤⣤⣀⣀⣀⣀⡀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '████╗  ██║██╔════╝██╔══██╗╚══██╔══╝██║   ██║████╗  ██║██╔════╝   ⠀⣿⣿⣿⣿⣿⣿⣿⣇⠀⣦⣤⣤⣄⣈⡉⠉⠛⠛⠷⢶⠄⢠⣴⣦⡀⠀⠀⠀⠀',
  '██╔██╗ ██║█████╗  ██████╔╝   ██║   ██║   ██║██╔██╗ ██║█████╗     ⠀⣿⣿⣿⣿⣿⣿⣿⣿⠀⠀⠀⠀⠉⠉⠛⠛⠷⣦⣀⠀⠀⢻⣿⣿⣿⡀⠀⠀⠀',
  '██║╚██╗██║██╔══╝  ██╔═══╝    ██║   ██║   ██║██║╚██╗██║██╔══╝     ⠀⣿⣿⣿⣿⣿⣿⣿⡏⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⣹⡆⠀⠀⠈⠉⠘⡇⠀⠀⠀',
  '██║ ╚████║███████╗██║        ██║   ╚██████╔╝██║ ╚████║███████╗   ⠀⣿⣿⣿⣿⣿⣿⡟⠁⠀⠀⢀⠀⢀⣀⣠⣤⡴⠾⠋⠀⠀⠀⢀⣠⡾⠃⠀⠀⠀',
  '╚═╝  ╚═══╝╚══════╝╚═╝        ╚═╝    ╚═════╝ ╚═╝  ╚═══╝╚══════╝   ⠀⣿⣿⣿⣿⣿⣿⠶⠶⠶⠀⠿⠃⠘⠉⠉⠀⠀⢀⣀⣤⣴⠾⠛⠉⠀⠀⠀⠀⠀',
  '                                                                 ⠀⣿⣿⣟⣉⣀⣀⣀⣀⣠⣤⣤⣤⣴⡶⠶⠿⠛⠛⠉⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '                                                                 ⠀⠛⠛⠋⠉⠉⠉⠉⠉⠉⠉⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
  '                                                                 ⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠈⠁⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀⠀',
]

const CADUCEUS_ART = [
  '.   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .',
  '  .   .   .   .   .   .   .   .   .   .   .   .   .   .   .  ',
  '.   .   .   .   .  .,+%%%+,.  .   .   .   .   .   .   .   .  ',
  '  .   .   .   . .:%XZDZUZ%C%:.  .   .   .   .   .   .   .    ',
  '.   .   .   . .:%XKVUDWCUEMNUX%:. .   .   .   .   .   .   .  ',
  '  .   .   . .,:%X/D%OPUCCUDTEDZTW%:.  .   .   .   .   .   .  ',
  '.   .   .  .,:%ZXRZUNNEUZ1RUDNPR%C%LZ:.   .   .   .   .   .  ',
  '  .   .   .,:%XZEMNUNP3CDCHVMBZT%F%&  .   .   .   .   .   .  ',
  '.   .   ...,%:%UDITTLE3TEPUCCBT%U%XZR:.   .   .   .   .   .  ',
  '  .   . ..,%::%XZRTEMKUWBTTEZU%UZ%DZBZ. .   .   .   .   .    ',
  '.   .   |..,%::%ZCXRGMJUREDUU36EHPX%TBZ%| .   .   .   .   .  ',
  '  .   . |..,%::%%ZZPULUTZUDEBUEMUZ%D%Z%:%|.   .   .   .   .  ',
  '.   .   |.:N?`      `:%ZZZ%:      `%EB::%|.   .   .   .   .  ',
  '  .   . |             .:U3:          .6%::  .   .   .   .    ',
  '.   .   |.           .:PX:            |M:|.   .   .   .   .  ',
  '  .   .  \\:.         `%&:            .j%:   .   .   .   .    ',
  '.   .   . \\::%oss%::..   `BR:.   .:UN::..   .   .   .   .    ',
  '  .   .   .\\::%::.       `%%%:%::%X%Z?`   .   .   .   .      ',
  '.   .   .   \\::..     .ZC%:::...%X%?`   .   .   .   .   .    ',
  '  .   .   .  \\..  `&:::%UZFNUB%`.   .   .   .   .   .   .    ',
  '.   .   .   .     .:%:%ZEIEZN`  ds %:`.   .   .   .   .   .  ',
  '  .   .   .   .   .::%UZEXZ4V`   .:%`   .   .   .   .   .    ',
  '.   .   .   .    ..::.%.Y.FUZB:%::. .   .   .   .   .   .    ',
  '  .   .   .   .  .        `s,z`:%::.  .   .   .   .   .      ',
  '.   .   .   .     ... .:::Y:T%%NBZ.?` .   .   .   .   .   .  ',
  '  .   .   .   .    ... :&:::%:%XXZ` .   .   .   .   .   .    ',
  '.   .   .   .   .   .::%UUBZZV.CZ%` .   .   .   .   .   .    ',
  '  .   .   .   .   . ..::X3BUR%ZX%`.   .   .   .   .   .      ',
  '.   .   .   .   .   . `::%&:?:ZUZY?`.   .   .   .   .   .    ',
  '  .   .   .   .   .   .   .   .   .   .   .   .   .   .   .  ',
  '.   .   .   .   .   .   .   .   .   .   .   .   .   .   .   .'
]

const LOGO_GRADIENT = [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2] as const
const CADUC_GRADIENT = [3, 3, 3, 2, 2, 2, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3] as const

const colorize = (art: string[], gradient: readonly number[], c: ThemeColors): Line[] => {
  const p = [c.primary, c.accent, c.border, c.muted]

  return art.map((text, i) => [p[gradient[i]!] ?? c.muted, text])
}

export const LOGO_WIDTH = Math.max(...LOGO_ART.map(line => line.length))
export const CADUCEUS_WIDTH = Math.max(...CADUCEUS_ART.map(line => line.length))

export const logo = (c: ThemeColors, customLogo?: string): Line[] =>
  colorize(LOGO_ART, LOGO_GRADIENT, c)

export const caduceus = (c: ThemeColors, customHero?: string): Line[] =>
  customHero ? parseRichMarkup(customHero) : colorize(CADUCEUS_ART, CADUC_GRADIENT, c)

export const artWidth = (lines: Line[]) => lines.reduce((m, [, t]) => Math.max(m, t.length), 0)

type Line = [string, string]
