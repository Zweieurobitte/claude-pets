// Mitron Ji, drawn pixel by pixel: 20 wide, 35 tall, one letter per pixel.
// White hair and beard, rimless glasses, a khaki Nehru jacket over a saffron kurta, white churidar.
export const W = 20
export const H = 35
export const COLORS: Record<string, string> = {
  w: '#f4f3ee', h: '#c8c6bf', s: '#dba273', S: '#b57c52', p: '#2a1a10', g: '#d2dae2',
  m: '#5c2018', T: '#fbf7ef', l: '#b4645a',
  v: '#7f7759', V: '#5f5940', k: '#3b3428', o: '#f28c28', O: '#cf6c12',
  c: '#f5f0e6', C: '#d6cebe', u: '#4a2e1a', U: '#2e1c10',
  b: '#5a554c', L: '#c3c9d0', I: '#eef2f5', q: '#5fb4ff', j: '#ece2c8', J: '#b8a882', R: '#d23a2a', r: '#ff9933', W: '#ffffff', G: '#138808', N: '#000080', Z: '#d8d0c0', P: '#ff5d8f',
}
const HEAD = [
  '......wwwwwwww......',
  '....wwwhwwwwhwww....',
  '...wwhwwwwwwwwhwww..',
  '..wwsssssssssssssw..',
  '..whsssssssssssshw..',
  '..wshhhsssssshhhsw..',
  '.SsgggggsssgggggsS..',
  '.SsgsppsgSgsppsgsS..',
  '.SsgsssgsSsgsssgsS..',
  '..sssssssSSsssssss..',
  '..ssssssSSSSssssss..',
  '..hssswwwwwwwwsssh..',
  '..hsswwwhhhhwwwssh..',
  '..hwwlTTTTTTTTlwwh..',
  '..hwwwlllllllllwwh..',
  '...hwwwwwwwwwwwwh...',
  '...whwwwwhwwwwhww...',
  '....hwwwwwwwwwwh....',
  '......hwwwwwwh......',
]
// Nehru jacket with a mandarin collar, saffron sleeves, kurta hem, churidar, juttis.
const BODY = [
  '......VvvoovvV......',
  '...vvvVvvoovvVvvv...',
  'oovvvvvvvVvvvvvvvvoo',
  'oOvvvvvvvkvvvvvvvvOo',
  'oOvvVvvvvVvvvvVvvvOo',
  'oOvvvvvvvkvvvvvvvvOo',
  'ssvvvvvvvVvvvvvvvvss',
  '.svvvvvvvkvvvvvvvvs.',
  '...oooooooooooooo...',
  '...oooooooOoooooo...',
  '...cccccc..cccccc...',
  '...ccCccc..cccCcc...',
  '...cccccc..cccccc...',
  '...ccCccc..cccCcc...',
  '..uuuuuuu..uuuuuuu..',
  '..uUuuuuu..uuuuuUu..',
]
const BASE = [...HEAD, ...BODY]
const swap = (rows: string[], at: Record<number, [number, string]>) =>
  rows.map((row, y) => (at[y] ? row.slice(0, at[y]![0]) + at[y]![1] + row.slice(at[y]![0] + at[y]![1].length) : row))

const IDLE = BASE
const BLINK = swap(BASE, { 7: [4, 'sSSsgSgsSSs'] })
const TALK = swap(BASE, { 14: [6, 'mmmmmmmmm'], 15: [7, 'llllll'] })
// One brow up, the other down, mouth open in disbelief.
const ANNOYED_A = swap(BASE, {
  4: [4, 'hhh'], 5: [4, 'sss'], 13: [6, 'TTTTTTTT'], 14: [6, 'mmmmmmmmm'], 15: [7, 'llllll'],
})
const ANNOYED_B = swap(ANNOYED_A, { 13: [5, 'llllllllll'], 14: [6, 'lmmmmmmml'], 15: [7, 'hwwwww'] })
// Right arm (his left) raised mid-speech: sleeve and hand cleared here, drawn by WAVE_ARM.
const WAVE = swap(TALK, { 22: [18, '..'], 23: [18, '..'], 24: [18, '..'], 25: [18, '..'], 26: [18, '.'] })
// Shouting, fist up: dark brows in a V, a vein, mouth an O. The raised arm is ARM.
const ANGRY_A = swap(WAVE, {
  1: [12, 'RwR'], 2: [12, 'wRw'], 4: [3, 'bbsssssssssbb'], 5: [4, 'sbbbssssbbbs'], 6: [7, 'bbsssbb'],
  13: [5, 'wwlmmmmlww'], 14: [6, 'wlmmmmmlw'], 15: [8, 'llll'],
})
const ANGRY_B = swap(ANGRY_A, { 13: [5, 'wlmmmmmmlw'], 14: [6, 'wmmmmmmmw'], 15: [7, 'wllllw'] })
// Laughing: eyes squeezed shut, mouth open, then closing.
const LAUGH_A = swap(TALK, { 7: [4, 'sSSsgSgsSSs'] })
const LAUGH_B = swap(BLINK, { 14: [6, 'lmmmmmmml'] })
// Dangling under the parachute: hands up on the straps, legs together.
const FALL = swap(BASE, {
  19: [0, 's.....VvvoovvV.....s'], 20: [0, 'o..vvvVvvoovvVvvv..o'], 21: [0, '.ovvvvvvvVvvvvvvvvo.'],
  22: [0, '..vvvvvvvkvvvvvvvv..'], 23: [0, '..vvVvvvvVvvvvVvvv..'], 24: [0, '..vvvvvvvkvvvvvvvv..'],
  25: [0, '..vvvvvvvVvvvvvvvv..'], 26: [0, '..vvvvvvvkvvvvvvvv..'],
  29: [0, '.....ccccc.ccccc....'], 30: [0, '.....ccCcc.ccCcc....'], 31: [0, '.....ccccc.ccccc....'],
  32: [0, '.....ccCcc.ccCcc....'], 33: [0, '.....uuuuu.uuuuu....'], 34: [0, '.....uUuuu.uuuUu....'],
})
const WALK_A = swap(BASE, {
  29: [0, '...ccccc....ccccc...'], 30: [0, '..ccCcc......cCccc..'], 31: [0, '..ccccc......ccccc..'],
  32: [0, '.ccCcc........cCccc.'], 33: [0, '.uuuuuu......uuuuuu.'], 34: [0, '.uUuuuu......uuuuUu.'],
})
const WALK_B = swap(BASE, {
  29: [0, '....ccccc..ccccc....'], 30: [0, '....ccCcc..ccCcc....'], 31: [0, '....ccccc..ccccc....'],
  32: [0, '....ccCcc..ccCcc....'], 33: [0, '...uuuuuu..uuuuuu...'], 34: [0, '...uUuuuu..uuuuUu...'],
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

// The raised arm for WAVE, drawn 17 right of him and 10 down: palm up by his ear, saffron sleeve down to the shoulder.
export const ARM_DX = 17
export const ARM_DY = 10
export const ARM = toRects(['..ss.', '.sss.', 'ssss.', '.sss.', '.ooo.', '.oOo.', '.ooo.', 'ooo..', 'oOo..', 'ooo..', '.oo..'])

// The parachute: a tricolour canopy 28 wide with a little chakra, and two lines down to his hands.
export const CHUTE_DX = -4
export const CHUTE_DY = -13
const chuteRows = (): string[] => {
  const width = 28
  const grid: string[][] = Array.from({ length: 33 }, () => Array(width).fill('.'))
  for (let r = 0; r < 7; r++) {
    const half = Math.round(14 * Math.sqrt(1 - ((6 - r) / 7) ** 2))
    for (let x = 14 - half; x < 14 + half; x++) {
      const isEdge = r === 0 || x === 14 - half || x === 13 + half
      grid[r]![x] = isEdge ? 'V' : r < 3 ? 'r' : r < 5 ? 'W' : 'G'
    }
  }
  grid[3]![13] = 'N'; grid[3]![14] = 'N'; grid[4]![13] = 'N'; grid[4]![14] = 'N'
  for (const [from, to] of [[1, 4], [26, 23]] as const) {
    for (let y = 7; y < 33; y++) {
      const x = Math.round(from + ((to - from) * (y - 7)) / 25)
      grid[y]![x] = 'Z'
    }
  }
  return grid.map(row => row.join(''))
}

export type Act = 'idle' | 'blink' | 'talk' | 'wave' | 'angryA' | 'angryB' | 'laughA' | 'laughB' | 'annoyedA' | 'annoyedB' | 'fall' | 'walkA' | 'walkB'
export const ROWS: Record<Act, string[]> = { idle: IDLE, blink: BLINK, talk: TALK, wave: WAVE, angryA: ANGRY_A, angryB: ANGRY_B, laughA: LAUGH_A, laughB: LAUGH_B, annoyedA: ANNOYED_A, annoyedB: ANNOYED_B, fall: FALL, walkA: WALK_A, walkB: WALK_B }
export const FRAMES = Object.fromEntries(Object.entries(ROWS).map(([k, v]) => [k, toRects(v)])) as Record<Act, Rect[]>
export const CHUTE = toRects(chuteRows())
export const HEART = toRects(['PP.PP', 'PPPPP', '.PPP.', '..P..'])

// His jhola: a khadi cloth bag on a strap over his shoulder, hanging at his side.
// Drawn 3 left of him and 19 down.
export const JHOLA_DX = -3
export const JHOLA_DY = 19
export const JHOLA = toRects(['....J', '...J.', '..J..', 'jjjj.', 'jJjj.', 'jjjj.', 'jjJj.', 'jjjj.', '.jj..'])

// A steel glass of water held up in his raised hand, drawn 17 right of him and 6 down.
export const GLASS_DX = 17
export const GLASS_DY = 6
export const GLASS = toRects(['LIL', 'LqL', 'LqL', 'LLL'])
