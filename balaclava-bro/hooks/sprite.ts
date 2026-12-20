// Balaclava Bro, drawn pixel by pixel: 20 wide, 35 tall, one letter per pixel.
export const W = 20
export const H = 35
export const COLORS: Record<string, string> = {
  k: '#2e2216', b: '#6b5a3e', B: '#806c4a', s: '#e39a70', S: '#b8694a', w: '#efe9e1', t: '#22b3cc', p: '#141414',
  l: '#d9785a', L: '#a24e3a', m: '#4a1812', v: '#c9a86a', V: '#9c7f48', c: '#cdb0a8', r: '#e8413a',
  n: '#3b3b3e', q: '#26262b', Q: '#6a6a72', o: '#5d5c38', O: '#45452a', u: '#7a4a22', U: '#4e2e14',
  j: '#7fc8ff', J: '#d9f0ff', K: '#2f6fd6', g: '#55652c', G: '#9aa3a8', x: '#e3e6ea', X: '#c0c5cc', Y: '#9aa1ab', f: '#ffd400', F: '#ff7a1a', e: '#fff3b0', a: '#b0612c', A: '#6e3a1a', W: '#f4f1ea', Z: '#d8d0c0', P: '#ff5d8f',
}
const HEAD = [
  '......kkkkkkkk......',
  '....kkbBbBbBbBkk....',
  '...kbBbBbBbBbBbBk...',
  '..kbBbBbBbBbBbBbBk..',
  '..kBbBbBbBbBbBbBbk..',
  '..kbkkkkkbBkkkkkbk..',
  '..kbssssSbBSssssbk..',
  '..kbwtptwbBwtptwbk..',
  '..kbsssssbBsssssbk..',
  '..kbkkkkkbBkkkkkbk..',
  '..kBbBbBbBbBbBbBbk..',
  '..kbBbBbBbBbBbBbBk..',
  '..kbBkkkkkkkkkkBbk..',
  '..kbkLllllllllLkbk..',
  '..kbklLllllllLlkbk..',
  '..kbkllLLLLLLllkbk..',
  '..kbBkkkkkkkkkkBbk..',
  '..kBbBbBbBbBbBbBbk..',
  '...kbBbBbBbBbBbBk...',
]
// Vest, plaid sleeves, gloves round a pistol, belt, cargo trousers in a wide stance, boots.
const BODY = [
  '..cccckbBbBbBkcccc..',
  '.vvVccccbBbBbccccVv.',
  'cvvVvvvvvvvvvvvvVvvc',
  'cvvvVvvvvvvvvvvVvvvc',
  'ccvvvvvvvvvvvvvvvvcc',
  '.ccvvvvvvvvvvvvvvcc.',
  '..cvvvvvvvvvvvvvvc..',
  '...kkkkkkkkkkkkkk...',
  '...oooooooooooooo...',
  '..ooooOooooooOoooo..',
  '..oooOOo....oOOooo..',
  '.oooooo......oooooo.',
  '.ooOooo......oooOoo.',
  'oooooo........oooooo',
  'uuuuuu........uuuuuu',
  'uUuuuuu......uuuuuUu',
]
const BASE = [...HEAD, ...BODY]
const swap = (rows: string[], at: Record<number, [number, string]>) =>
  rows.map((row, y) => (at[y] ? row.slice(0, at[y]![0]) + at[y]![1] + row.slice(at[y]![0] + at[y]![1].length) : row))

const IDLE = BASE
const BLINK = swap(BASE, { 7: [4, 'SSSSSbBSSSSS'] })
const TALK = swap(BASE, { 13: [5, 'Lllllllll'], 14: [5, 'smmmmmmmms'], 15: [5, 'sLllllllLs'] })
// Brows down at the middle, a red vein, mouth wide open in a shout.
const ANGRY_A = swap(BASE, {
  2: [12, 'rBr'], 3: [12, 'BrB'],
  6: [4, 'sskkkbBkkkss'], 7: [4, 'kwtpwbBwptwk'],
  13: [5, 'ssllllllss'], 14: [5, 'slmmmmmmls'], 15: [5, 'LmmmmmmmmL'],
})
const ANGRY_B = swap(ANGRY_A, { 13: [5, 'slllllllls'], 14: [5, 'lmmmmmmmml'], 15: [5, 'LmmmmmmmmL'] })
// Dangling under the parachute: arms up on the straps, legs together.
const FALL = swap(BASE, {
  19: [0, 'n.cccckbBbBbBkcccc.n'], 20: [0, 'cvvVccccbBbBbccccVvc'], 21: [0, '.vvVvvvvvvvvvvvvVvv.'],
  22: [0, '.vvvVvvvvvvvvvvVvvv.'], 23: [0, '..vvvvvvvvvvvvvvvv..'], 24: [0, '...vvvvvvvvvvvvvv...'],
  25: [0, '...vvvvvvvvvvvvvv...'], 26: [0, '...kkkkkkkkkkkkkk...'],
  29: [0, '....oooOoooooOooo...'], 30: [0, '.....ooooo.ooooo....'], 31: [0, '.....ooOoo.ooOoo....'],
  32: [0, '.....ooooo.ooooo....'], 33: [0, '.....uuuuu.uuuuu....'], 34: [0, '.....uUuuu.uuuUu....'],
})

// Walking: one leg forward, then the other.
const WALK_A = swap(BASE, {
  29: [0, '...oooOo...oOooo....'], 30: [0, '...ooooo....ooooo...'], 31: [0, '...ooOoo.....ooOoo..'],
  32: [0, '...ooooo......ooooo.'], 33: [0, '..uuuuuu.....uuuuuu.'], 34: [0, '..uUuuuu.....uuuuUu.'],
})
const WALK_B = swap(BASE, {
  29: [0, '....oooOo...oOooo...'], 30: [0, '...ooooo...ooooo....'], 31: [0, '..ooOoo....ooOoo....'],
  32: [0, '.ooooo.....ooooo....'], 33: [0, '.uuuuuu....uuuuuu...'], 34: [0, '.uUuuuu....uuuuUu...'],
})

export type Rect = readonly [number, number, number, number, string]
const toRects = (rows: string[]): Rect[] => {
  const out: Rect[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]!
      if (ch === '.') { x++; continue }
      let end = x
      while (end < row.length && row[end] === ch) end++
      out.push([x, y, end - x, 1, ch])
      x = end
    }
  })
  return out
}

// The parachute: a striped canopy 28 wide, and two lines down to his hands. Drawn 4 left of him
// and 13 above his head.
export const CHUTE_DX = -4
export const CHUTE_DY = -13
const chuteRows = (): string[] => {
  const width = 28
  const grid: string[][] = Array.from({ length: 33 }, () => Array(width).fill('.'))
  for (let r = 0; r < 7; r++) {
    const half = Math.round(14 * Math.sqrt(1 - ((6 - r) / 7) ** 2))
    for (let x = 14 - half; x < 14 + half; x++) {
      const isEdge = r === 0 || x === 14 - half || x === 13 + half
      grid[r]![x] = isEdge ? 'k' : Math.floor(x / 4) % 2 ? 'W' : 'r'
    }
  }
  for (const [from, to] of [[1, 4], [26, 23]] as const) {
    for (let y = 7; y < 33; y++) {
      const x = Math.round(from + ((to - from) * (y - 7)) / 25)
      grid[y]![x] = 'Z'
    }
  }
  return grid.map(row => row.join(''))
}

export type Act = 'idle' | 'blink' | 'talk' | 'angryA' | 'angryB' | 'fall' | 'walkA' | 'walkB'
export const ROWS: Record<Act, string[]> = { idle: IDLE, blink: BLINK, talk: TALK, angryA: ANGRY_A, angryB: ANGRY_B, fall: FALL, walkA: WALK_A, walkB: WALK_B }
export const FRAMES = Object.fromEntries(Object.entries(ROWS).map(([k, v]) => [k, toRects(v)])) as Record<Act, Rect[]>
export const CHUTE = toRects(chuteRows())
export const HEART = toRects(['PP.PP', 'PPPPP', '.PPP.', '..P..'])

// A little AK-47 held across him, facing right: wooden stock, black receiver, wooden handguard,
// barrel and front sight, pistol grip and the curved magazine. Drawn 1 left of him and 23 down,
// then his gloves on the grip and the handguard.
export const AK_DX = -1
export const AK_DY = 23
export const AK = toRects([
  'Aa....qqqqqqqq.....Q..',
  'aaaaaaqqQQqqqqaaaaqqqq',
  '.AAaaaqqqqqqqqAAAA....',
  '.......qq..qqq........',
  '........q...qqq.......',
  '.............qq.......',
])
export const GLOVES: Rect[] = [[6, 24, 2, 2, 'n'], [13, 24, 2, 2, 'n']]

// Flames from the muzzle while he fires, two flickers, drawn just past the barrel's end.
export const FLASH_DX = 21
export const FLASH_DY = 22
export const FLASHES = [
  toRects(['.F.F.', 'FffF.', 'eeffF', 'FffF.', '.F.F.']),
  toRects(['.....', '.fF..', 'eefF.', '.fF..', '.....']),
]

// The grenade he lobs: pin and lever on top, green body.
export const NADE = toRects(['.G.', 'gGg', 'ggg', 'ggg'])

// A water bottle raised to the corner of his mouth, his glove under it.
export const BOTTLE: Rect[] = [...toRects(['.K.', 'JJJ', 'jjj', 'jjj', 'JJJ']).map(([x, y, w, t, c]) => [x + 13, y + 11, w, t, c] as const), [13, 16, 2, 2, 'n']]
