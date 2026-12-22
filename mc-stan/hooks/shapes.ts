// Turns a pet's look (see look.ts) into the frames he is drawn with: 20 wide, 35 tall, one letter per pixel.
import { LOOK } from './look.js'

export const W = 20
export const H = 35
export type Look = {
  colors: Record<string, string>
  head: string[] // 19 rows, bare of brows, eyes, glasses and mouth
  torso: string[] // 10 rows, neck to hem; arms in the outer two columns
  brow: string // drawn at row browY from column 5
  browY: number
  eyes?: string // drawn at row 7 from column 5, where the glasses leave them bare
  shades: readonly [number, string[]] // first row, then rows from column 3
  mouth: string[] // his resting mouth, three rows from column 6, row 12
  beard?: string[] // rows from column 6, row 15
  arm: string[] // the raised arm, palm first
  isLeftHanded?: boolean // raises the arm on the other side
  held?: { x: number; y: number; rows: string[] } // always with him
  raised?: string[] // in the raised hand while he talks
  bag?: { x: number; y: number; rows: string[] } // picked up for a walk
  hasSpread?: boolean // throws both arms wide instead of raising one
  chute: [string, string]
}

const legs = [
  '...cccccc..cccccc...', '...ccCccc..cccCcc...', '...cccccc..cccccc...', '...ccCccc..cccCcc...',
  '..uuuuuuu..uuuuuuu..', '..uUuuuuu..uuuuuUu..',
]
const legsFall = [
  '.....ccccc.ccccc....', '.....ccCcc.ccCcc....', '.....ccccc.ccccc....', '.....ccCcc.ccCcc....',
  '.....uuuuu.uuuuu....', '.....uUuuu.uuuUu....',
]
const legsA = [
  '...ccccc....ccccc...', '..ccCcc......cCccc..', '..ccccc......ccccc..', '.ccCcc........cCccc.',
  '.uuuuuu......uuuuuu.', '.uUuuuu......uuuuUu.',
]
const legsB = [
  '....ccccc..ccccc....', '....ccCcc..ccCcc....', '....ccccc..ccccc....', '....ccCcc..ccCcc....',
  '...uuuuuu..uuuuuu...', '...uUuuuu..uuuuUu...',
]

// Lays rows over a drawing from (x, y): '.' keeps what is there, '_' clears it.
const over = (base: string[], x: number, y: number, rows: string[]) =>
  base.map((row, at) => {
    const top = rows[at - y]
    if (top === undefined) return row
    return [...row].map((ch, i) => { const c = top[i - x]; return c === undefined || c === '.' ? ch : c === '_' ? '.' : c }).join('')
  })

type Mood = 'calm' | 'blink' | 'annoyed' | 'angry' | 'laugh'
const face = (mood: Mood, mouth: string[]) => {
  let rows = LOOK.head
  if (LOOK.eyes) rows = over(rows, 5, 7, [mood === 'blink' || mood === 'laugh' ? 'SSSS..SSSS' : LOOK.eyes])
  const y = LOOK.browY
  if (mood === 'angry') rows = over(over(rows, 5, y - 1, ['bb......bb', '.bbb..bbb.']), 12, 1, ['R.R', '.R.', 'R.R'])
  else if (mood === 'annoyed') rows = over(over(rows, 5, y - 1, [LOOK.brow.slice(0, 5)]), 10, y, [LOOK.brow.slice(5)])
  else rows = over(rows, 5, y, [LOOK.brow])
  rows = over(rows, 3, LOOK.shades[0], LOOK.shades[1])
  rows = over(rows, 6, 12, mouth)
  return LOOK.beard ? over(rows, 6, 15, LOOK.beard) : rows
}
const TALKING = ['........', '.mmmmmm.', '..llll..']
const SMIRK = ['........', '..lllS..', '........']
const SHOUT_A = ['..llll..', '.lmmmml.', '..llll..']
const SHOUT_B = ['.TTTTTT.', '.mmmmmm.', '..llll..']
const GRIN = ['S......S', '.TTTTTT.', '..llll..']

const whole = (head: string[], torso = LOOK.torso, below = legs) => [...head, ...torso, ...below]
const armless = (rows: string[], x: number) => over(rows, x, 3, Array<string>(5).fill('__'))
const raisedTorso = armless(LOOK.torso, LOOK.isLeftHanded ? 0 : 18)
const bareTorso = armless(armless(LOOK.torso, 0), 18)
const fallTorso = over(over(over(bareTorso, 0, 0, ['s..................s']), 0, 1, ['o..................o']), 0, 2, ['_o................o_'])

export type Act = 'idle' | 'blink' | 'talk' | 'wave' | 'spread' | 'angryA' | 'angryB' | 'laughA' | 'laughB' | 'annoyedA' | 'annoyedB' | 'fall' | 'walkA' | 'walkB'
export const ROWS: Record<Act, string[]> = {
  idle: whole(face('calm', LOOK.mouth)),
  blink: whole(face('blink', LOOK.mouth)),
  talk: whole(face('calm', TALKING)),
  wave: whole(face('calm', TALKING), raisedTorso),
  spread: whole(face('calm', GRIN), bareTorso),
  angryA: whole(face('angry', SHOUT_A), raisedTorso),
  angryB: whole(face('angry', SHOUT_B), raisedTorso),
  laughA: whole(face('laugh', SHOUT_B)),
  laughB: whole(face('laugh', GRIN)),
  annoyedA: whole(face('annoyed', SMIRK)),
  annoyedB: whole(face('annoyed', TALKING)),
  fall: whole(face('calm', TALKING), fallTorso, legsFall),
  walkA: whole(face('calm', LOOK.mouth), LOOK.torso, legsA),
  walkB: whole(face('calm', LOOK.mouth), LOOK.torso, legsB),
}

export type Rect = readonly [number, number, number, number, string]
const toRects = (rows: string[], dx = 0, dy = 0): Rect[] => {
  const out: Rect[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]!
      if (ch === '.') { x++; continue }
      let end = x
      while (end < row.length && row[end] === ch) end++
      out.push([x + dx, y + dy, end - x, 1, ch])
      x = end
    }
  })
  return out
}
const mirror = (rects: Rect[]): Rect[] => rects.map(([x, y, w, t, c]) => [W - x - w, y, w, t, c] as const)
const onHandSide = (rects: Rect[]) => (LOOK.isLeftHanded ? mirror(rects) : rects)

export const COLORS: Record<string, string> = {
  R: '#e0402f', P: '#ff5d8f', Z: '#d8d0c0', L: '#c3c9d0', I: '#eef2f5', B: '#5fb4ff', T: '#fbf7ef', m: '#4a1812', e: '#f7f4ee',
  '1': LOOK.chute[0], '2': LOOK.chute[1], ...LOOK.colors,
}
export const FRAMES = Object.fromEntries(Object.entries(ROWS).map(([k, v]) => [k, toRects(v)])) as Record<Act, Rect[]>
export const ARM = onHandSide(toRects(LOOK.arm, 17, 10))
export const GLASS = onHandSide(toRects(['LIL', 'LBL', 'LBL', 'LLL'], 18, 6))
export const RAISED = LOOK.raised ? onHandSide(toRects(LOOK.raised, 18, 10 - LOOK.raised.length)) : []
export const HELD = LOOK.held ? toRects(LOOK.held.rows, LOOK.held.x, LOOK.held.y) : []
export const BAG = LOOK.bag ? toRects(LOOK.bag.rows, LOOK.bag.x, LOOK.bag.y) : []
const wing = toRects(['ss.........', 'sssooooooo.', '.ssoooooooo', '.....OOOOOO'], -8, 19)
export const WINGS = [...wing, ...mirror(wing)]
export const HEART = toRects(['PP.PP', 'PPPPP', '.PPP.', '..P..'])

// The parachute: a striped canopy 28 wide, and two lines down to his hands.
const chuteRows = (): string[] => {
  const grid = Array.from({ length: 33 }, () => Array<string>(28).fill('.'))
  for (let r = 0; r < 7; r++) {
    const half = Math.round(14 * Math.sqrt(1 - ((6 - r) / 7) ** 2))
    for (let x = 14 - half; x < 14 + half; x++) grid[r]![x] = Math.floor(x / 4) % 2 ? '1' : '2'
  }
  for (const [from, to] of [[1, 4], [26, 23]] as const)
    for (let y = 7; y < 33; y++) grid[y]![Math.round(from + ((to - from) * (y - 7)) / 25)] = 'Z'
  return grid.map(row => row.join(''))
}
export const CHUTE = toRects(chuteRows(), -4, -13)
