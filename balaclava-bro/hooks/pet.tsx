// The drawing: Balaclava Bro's pixels as small boxes, and what he says in a pixel bubble.
// One tap: "BLYAT!". Two quick taps: angry, "SUKA BLYAT!". Drag him and let go: he floats down on a
// parachute asking what you are doing. Left alone for a few minutes, little hearts float up.
// Between all that he strolls along the top of the message box with his rifle, and now and then
// mutters about his team, reminds you to drink water, or lobs a fire grenade because he is bored. Tap him like crazy and he opens fire; keep at it and he throws a grenade, and every tap after that throws another.
// The first tap of each morning gets a good morning.
import type { ClientModule } from 'claude-code'

import { BOTTLE, NADE, AK, AK_DX, AK_DY, FLASH_DX, FLASH_DY, FLASHES, CHUTE, CHUTE_DX, CHUTE_DY, COLORS, FRAMES, GLOVES, H, HEART, W, type Act } from './sprite.js'

export type BroProps = { homeFromRight: number; greetedDay: string }
type Grab = { dx: number; dy: number; sx: number; sy: number; isDragged: boolean }
type Heart = { x: number; y: number; born: number }
// A thrown grenade, in pixels of the region: where it left his hand, which way, and when.
type Nade = { x: number; dir: 1 | -1; born: number; kind: 'smoke' | 'fire'; range: number }
type State = {
  props: BroProps
  beat: number
  x: number | null // pixels from the left of the region
  lift: number // pixels above the ground
  grab: Grab | null
  isFalling: boolean
  landSayUntil: number
  pending: number | null // when a first tap landed, waiting to see if a second follows
  talkUntil: number
  angryUntil: number
  shootUntil: number
  nades: Nade[] // in the air or smoking, newest last
  spamUntil: number // while taps keep coming before this, each tap throws another
  nextBoredNade: number
  taps: number[] // recent taps, to tell a frenzy of tapping
  blinkUntil: number
  nextBlink: number
  lastTouch: number
  hearts: Heart[]
  nextHeart: number
  talkText: string
  greetedDay: string
  idleText: string
  idleUntil: number
  nextIdle: number
  walkTo: number | null // where he is strolling to, in pixels
  nextWalk: number
  facing: 1 | -1
  drawn: string
  count: number
}

const TICK = 100
const DOUBLE_MS = 320
// This many taps within FRENZY_MS and he opens fire.
const FRENZY_TAPS = 4
const FRENZY_MS = 2000
const SHOOT_MS = 2500
// Keep going to this many taps within NADE_WINDOW_MS and he throws a grenade, which smokes.
const NADE_TAPS = 10
const NADE_WINDOW_MS = 4500
const NADE_FLIGHT_MS = 900
const NADE_MS = 6000
const NADE_RANGE = 46
const NADE_SAY = 'FIRE IN THE HOLE!'
// Grenade spam: taps closer than this keep it going; at most this many at once, one per NADE_GAP_MS.
const SPAM_MS = 1500
const MAX_NADES = 6
const NADE_GAP_MS = 180
const LONELY_MS = 3 * 60_000
const HEART_MS = 2400
const FALL_PER_TICK = 2
const WALK_PER_TICK = 0.7
// One pixel of the pet in cells of the surface, as the other pets use.
const SIZE = { x: 0.36, y: 0.16 }
const PAPER = '#fffaf0'
const INK = '#33302b'
const ANGRY_PAPER = '#ffe3dd'
const ANGRY_INK = '#b3261e'
const TAP = 'BLYAT!'
const DOUBLE = 'SUKA BLYAT!'
const LANDING = 'What are you doing, step-T?'
const MORNING = 'Good morning Dawg!'
const WATER = 'Dont forget to sip water'
const IDLE_LINES = ['My teammates are NPCs', 'Aim.exe stopped working??', WATER]
const BORED = 'I was bored'
// Every few minutes, left alone, he lobs a fire grenade for fun.
const BORED_MIN_MS = 4 * 60_000
const BORED_SPAN_MS = 4 * 60_000
const dayOf = (now: number) => new Date(now).toDateString()
const isMorning = (now: number) => { const hour = new Date(now).getHours(); return hour >= 5 && hour < 12 }

// Pixels kept clear at each side for what sticks out of his box (props, flashes), and above
// him for the parachute, so none of it is drawn past the edge of the screen.
const EDGE = 7
const ABOVE = 13
// The speech bubble keeps this far from every edge, in cells, border included.
const MARGIN = 0.6
const r2 = (v: number) => Math.round(v * 100) / 100

const Bro: ClientModule<BroProps, State> = (props, surface) => {
  const { Box, Text } = surface.elements
  const { columns, rows } = surface
  const room = () => surface.columns / SIZE.x
  const sky = () => surface.rows / SIZE.y
  const minX = () => EDGE
  const maxX = () => Math.max(EDGE, room() - W - EDGE)
  // He can be held right up to the top; falling, he stays low enough for the parachute above him.
  const maxLift = () => Math.max(0, sky() - H)
  const maxFall = () => Math.max(0, sky() - H - ABOVE)

  if (surface.state === undefined) {
    const start = Date.now()
    const state: State = {
      props, beat: 0, x: null, lift: 0, grab: null, isFalling: false, landSayUntil: 0, pending: null,
      talkUntil: 0, angryUntil: 0, shootUntil: 0, nades: [], spamUntil: 0, nextBoredNade: start + BORED_MIN_MS + Math.random() * BORED_SPAN_MS, taps: [], blinkUntil: 0, nextBlink: start + 2500, lastTouch: start, hearts: [], nextHeart: 0, talkText: TAP, greetedDay: props.greetedDay, idleText: '', idleUntil: 0, nextIdle: start + 30_000 + Math.random() * 30_000, walkTo: null, nextWalk: start + 4000, facing: 1,
      drawn: '', count: 0,
    }
    surface.every(TICK, () => {
      const s = surface.state ?? state
      if (surface.columns === 0) return
      s.beat++
      const now = Date.now()
      const calm = surface.isMotionReduced
      if (s.x === null) s.x = Math.max(1, (surface.columns - s.props.homeFromRight) / SIZE.x)
      s.x = Math.max(minX(), Math.min(maxX(), s.x))
      s.lift = Math.max(0, Math.min(s.isFalling ? maxFall() : maxLift(), s.lift))

      if (s.isFalling) {
        s.lift = calm ? 0 : Math.max(0, s.lift - FALL_PER_TICK)
        if (s.lift === 0) {
          s.isFalling = false
          s.landSayUntil = now + 2200
        }
      }
      s.nades = s.nades.filter(n => now - n.born < NADE_MS)
      const isBusy = s.nades.length > 0 || now < s.shootUntil || s.grab !== null || s.isFalling || s.pending !== null || now < s.talkUntil || now < s.angryUntil || now < s.landSayUntil
      if (isBusy || calm || now < s.idleUntil) {
        s.walkTo = null
      } else if (s.walkTo === null && now > s.nextWalk) {
        const span = maxX()
        s.walkTo = Math.max(minX(), Math.min(span, s.x + (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 60)))
      }
      if (s.walkTo !== null) {
        const gap = s.walkTo - s.x
        s.facing = gap < 0 ? -1 : 1
        if (Math.abs(gap) <= WALK_PER_TICK) {
          s.x = s.walkTo
          s.walkTo = null
          s.nextWalk = now + 3000 + Math.random() * 7000
        } else {
          s.x += Math.sign(gap) * WALK_PER_TICK
        }
      }
      if (!isBusy && !calm && now > s.nextBoredNade && now >= s.idleUntil) {
        // Thrown toward the side with more room, so it lands clear of him.
        s.facing = s.x + W / 2 > room() / 2 ? -1 : 1
        s.nades.push({ x: s.x + (s.facing > 0 ? W - 4 : 2), dir: s.facing, born: now, kind: 'fire', range: NADE_RANGE })
        s.walkTo = null
        s.nextBoredNade = now + BORED_MIN_MS + Math.random() * BORED_SPAN_MS
        s.nextIdle = Math.max(s.nextIdle, now + 15_000)
      } else if (isBusy) {
        s.idleUntil = 0
      } else if (now > s.nextIdle) {
        s.idleText = IDLE_LINES[Math.floor(Math.random() * IDLE_LINES.length)]!
        s.idleUntil = now + (s.idleText === WATER ? 4500 : 3000)
        s.walkTo = null
        s.nextIdle = now + 45_000 + Math.random() * 45_000
      }
      if (s.pending !== null && now - s.pending > DOUBLE_MS) {
        s.pending = null
        s.idleUntil = 0
        const today = dayOf(now)
        const isFirstToday = isMorning(now) && s.greetedDay !== today && s.props.greetedDay !== today
        s.talkText = isFirstToday ? MORNING : TAP
        if (isFirstToday) {
          s.greetedDay = today
          surface.post({ greetedDay: today })
        }
        s.talkUntil = now + 1800
      }
      if (now > s.nextBlink) {
        s.blinkUntil = now + 160
        s.nextBlink = now + 2500 + Math.random() * 3500
      }
      s.hearts = s.hearts.filter(h0 => now - h0.born < HEART_MS)
      if (now - s.lastTouch > LONELY_MS && !s.grab && !s.isFalling && now > s.nextHeart) {
        s.hearts.push({ x: s.x + 6 + Math.random() * 8, y: s.lift + H + 1, born: now })
        s.nextHeart = now + 1300
      }

      const key = [act(s, now, calm), s.facing, Math.round(s.x * 2), Math.round(s.lift), bob(s, now, calm), shake(s, now, calm), saying(s, now),
        s.hearts.length || s.nades.length || now < s.shootUntil ? s.beat : 0].join(' ')
      if (key !== s.drawn) surface.setState({ ...s, drawn: key, count: s.count + 1 })
    })
    surface.onPointer((e) => {
      const s = surface.state ?? state
      if (s.x === null) return
      const now = Date.now()
      const px = (e.fine?.x ?? e.x + 0.5) / SIZE.x
      const py = (surface.rows - (e.fine?.y ?? e.y + 0.5)) / SIZE.y
      const isOn = px >= s.x && px <= s.x + W && py >= s.lift && py <= s.lift + H + 1

      if (e.type === 'down' && isOn) {
        s.grab = { dx: px - s.x, dy: py - s.lift, sx: px, sy: py, isDragged: false }
        s.lastTouch = now
        s.hearts = []
        s.walkTo = null
      } else if (e.type === 'move' && s.grab) {
        if (Math.hypot(px - s.grab.sx, py - s.grab.sy) > 2) s.grab.isDragged = true
        if (s.grab.isDragged) {
          s.isFalling = false
          s.talkUntil = 0
          s.angryUntil = 0
          s.landSayUntil = 0
          s.x = Math.max(minX(), Math.min(maxX(), px - s.grab.dx))
          s.lift = Math.max(0, Math.min(maxLift(), py - s.grab.dy))
        }
      } else if ((e.type === 'up' || e.type === 'leave') && s.grab) {
        const wasDragged = s.grab.isDragged
        s.grab = null
        s.lastTouch = now
        if (wasDragged) {
          if (s.lift > 1) { s.isFalling = true; s.lift = Math.min(s.lift, maxFall()) }
          else s.landSayUntil = now + 2200
        } else if (e.type === 'up') {
          s.taps = [...s.taps.filter(t => now - t < NADE_WINDOW_MS), now]
          const recent = s.taps.filter(t => now - t < FRENZY_MS).length
          const last = s.nades.at(-1)
          if (now < s.spamUntil) {
            // Still spamming: every tap lobs another, each landing somewhere a little different.
            s.spamUntil = now + SPAM_MS
            if (s.nades.length < MAX_NADES && (!last || now - last.born > NADE_GAP_MS))
              s.nades.push({ x: s.x + (s.facing > 0 ? W - 4 : 2), dir: s.facing, born: now, kind: 'smoke', range: 22 + Math.random() * 60 })
          } else if (s.taps.length >= NADE_TAPS) {
            // Still tapping after all that shooting: out comes a grenade.
            s.nades.push({ x: s.x + (s.facing > 0 ? W - 4 : 2), dir: s.facing, born: now, kind: 'smoke', range: NADE_RANGE })
            s.spamUntil = now + SPAM_MS
            s.taps = []
            s.shootUntil = 0
            s.pending = null
            s.talkUntil = 0
            s.angryUntil = 0
            s.idleUntil = 0
          } else if (recent >= FRENZY_TAPS || now < s.shootUntil) {
            // Tapping away at him: he opens fire, and every tap keeps him firing.
            s.shootUntil = now + SHOOT_MS
            s.pending = null
            s.talkUntil = 0
            s.angryUntil = 0
            s.idleUntil = 0
          } else if (s.pending !== null && now - s.pending <= DOUBLE_MS) {
            s.pending = null
            s.talkUntil = 0
            s.angryUntil = now + 2600
          } else {
            s.pending = now
          }
        }
      } else {
        return
      }
      surface.setState({ ...s, count: s.count + 1 })
    })
    surface.setState(state)
    return <Box width="100%" height="100%" />
  }

  const s = surface.state
  s.props = props
  if (columns === 0 || s.x === null) return <Box width="100%" height="100%" />

  const now = Date.now()
  const calm = surface.isMotionReduced
  const which = act(s, now, calm)
  const isAngry = which === 'angryA' || which === 'angryB'
  // Clamped once more where he is drawn, so a shake, a breath or a hop never takes him past an edge.
  const x0 = Math.max(minX(), Math.min(maxX(), s.x + shake(s, now, calm)))
  const top0 = Math.max(0, Math.min(sky() - H, sky() - H - s.lift - bob(s, now, calm)))

  const flip = s.facing < 0
  // A shape of his own, in his pixels, mirrored when he faces left.
  const own = (x: number, y: number, wide: number, tall: number, color: string) => pixel(x0 + (flip ? W - x - wide : x), top0 + y, wide, tall, color)
  const pixel = (x: number, y: number, wide: number, tall: number, color: string) => (
    <Box
      position="absolute"
      left={r2(x * SIZE.x)}
      top={r2(y * SIZE.y)}
      width={r2((wide + 0.12) * SIZE.x)}
      height={r2((tall + 0.12) * SIZE.y)}
      backgroundColor={COLORS[color]!}
    />
  )
  const shapes = [] as ReturnType<typeof pixel>[]
  if (s.isFalling) for (const [x, y, wide, tall, color] of CHUTE) shapes.push(pixel(x0 + CHUTE_DX + x, top0 + CHUTE_DY + y, wide, tall, color))
  for (const [x, y, wide, tall, color] of FRAMES[which]) shapes.push(own(x, y, wide, tall, color))
  if (which !== 'fall') {
    for (const [x, y, wide, tall, color] of AK) shapes.push(own(x + AK_DX, y + AK_DY, wide, tall, color))
    for (const [x, y, wide, tall, color] of GLOVES) shapes.push(own(x, y, wide, tall, color))
  }
  if (now < s.idleUntil && s.idleText === WATER) for (const [x, y, wide, tall, color] of BOTTLE) shapes.push(own(x, y, wide, tall, color))
  if (now < s.shootUntil) {
    const flash = FLASHES[calm ? 0 : s.beat % 2]!
    for (const [x, y, wide, tall, color] of flash) shapes.push(own(x + FLASH_DX, y + FLASH_DY, wide, tall, color))
    // Tracers streaking away from the barrel, as far as the region goes.
    if (!calm)
      for (let k = 0; k < 4; k++) {
        const far = 28 + ((s.beat * 7 + k * 23) % 92)
        const tx = flip ? x0 + W - far - 2 : x0 + far
        if (tx > 0 && tx < room() - 2) shapes.push(pixel(tx, top0 + 24 + (k % 2), 2, 1, 'f'))
      }
  }
  for (const heart of s.hearts) {
    const age = (now - heart.born) / HEART_MS
    const hx = heart.x + Math.sin(age * 6 + heart.born) * 1.5
    const hy = sky() - heart.y - age * 18 - 4
    if (hy < 0) continue
    for (const [x, y, wide, tall, color] of HEART) shapes.push(pixel(hx + x, hy + y, wide, tall, color))
  }

  for (const nade of s.nades) {
    const t = now - nade.born
    const ground = sky() - 4
    const hand = 20 // pixels above the ground where it leaves his hand
    const along = Math.min(1, t / NADE_FLIGHT_MS)
    // Lands far enough in from the edges that its flames and smoke stay on screen.
    const nx = Math.max(9, Math.min(room() - 12, nade.x + nade.dir * nade.range * along))
    const ny = ground - hand * (1 - along) - 22 * Math.sin(Math.PI * along)
    for (const [x, y, wide, tall, color] of NADE) shapes.push(pixel(nx + x, ny + y, wide, tall, color))
    const isFire = nade.kind === 'fire'
    const FIRE_MS = 2600
    if (isFire && t > NADE_FLIGHT_MS && t < NADE_FLIGHT_MS + FIRE_MS) {
      // Flames licking up from where it landed, flickering and dying down.
      const left = 1 - (t - NADE_FLIGHT_MS) / FIRE_MS
      for (let k = 0; k < 7; k++) {
        const flicker = calm ? 0.8 : 0.6 + 0.4 * Math.abs(Math.sin(s.beat * 0.9 + k * 1.7))
        const tall = (6 + 10 * Math.sin(((k + 0.5) / 7) * Math.PI)) * flicker * (0.4 + 0.6 * left)
        const fx = nx + 1.5 + (k - 3) * 3 - 1.5
        shapes.push(pixel(fx, ground + 4 - tall, 3, tall, 'F'))
        shapes.push(pixel(fx + 0.5, ground + 4 - tall * 0.65, 2, tall * 0.65, 'f'))
        shapes.push(pixel(fx + 1, ground + 4 - tall * 0.3, 1, tall * 0.3, 'e'))
      }
    }
    if (t > NADE_FLIGHT_MS + (isFire ? FIRE_MS * 0.6 : 0)) {
      // Puffs of smoke that swell, rise and thin out, one after another.
      for (let k = 0; k < 8; k++) {
        const age = (t - NADE_FLIGHT_MS - (isFire ? FIRE_MS * 0.6 : 0) - k * 280) / 2400
        if (age < 0 || age > 1) continue
        const r = 3 + 7 * age
        const cx = nx + 1.5 + Math.sin(k * 2.3) * 6 + (calm ? 0 : Math.sin(age * 3 + k) * 2)
        const cy = ground + 2 - (calm ? 6 : 4 + 16 * age) - (k % 3) * 2
        const color = age < 0.4 ? 'x' : age < 0.75 ? 'X' : 'Y'
        shapes.push(pixel(cx - r, cy - r / 2, 2 * r, r, color), pixel(cx - r / 2, cy - r, r, 2 * r, color))
      }
    }
  }

  const say = saying(s, now)
  if (!say) return <Box width={columns} height={rows}>{shapes}</Box>

  // A pixel bubble beside his head, on the side with more room, its tail at his mouth. A line too
  // long for that room wraps onto more lines, and the bubble never crosses the edge of the screen.
  const { x: px, y: py } = SIZE
  const rightRoom = columns - MARGIN - (x0 + W + 3) * px
  const leftRoom = (x0 - 3) * px - MARGIN
  const onRight = rightRoom >= say.length + 2 || rightRoom >= leftRoom
  const sideRoom = Math.floor(onRight ? rightRoom : leftRoom)
  // Squeezed against an edge with no room beside him: the bubble may cover him instead.
  const fitRoom = sideRoom >= 14 ? sideRoom : Math.floor(columns - 2 * MARGIN)
  const lines = wrap(say, Math.max(4, fitRoom - 2))
  const width = Math.max(...lines.map(l => l.length)) + 2
  const tall = lines.length
  const besideLeft = onRight ? (x0 + W + 3) * px : (x0 - 3) * px - width
  const left = Math.max(MARGIN, Math.min(columns - MARGIN - width, besideLeft))
  const mouth = (top0 + 14) * py
  const top = Math.max(MARGIN, Math.min(rows - MARGIN - tall, mouth - tall / 2))
  const paper = isAngry ? ANGRY_PAPER : PAPER
  const ink = isAngry ? ANGRY_INK : INK
  const slab = (grow: number, color: string) => {
    const l = left - grow * px
    const t = top - grow * py
    const w = width + 2 * grow * px
    const high = tall + 2 * grow * py
    return [
      <Box position="absolute" left={l + px} top={t} width={w - 2 * px} height={high} backgroundColor={color} />,
      <Box position="absolute" left={l} top={t + py} width={w} height={high - 2 * py} backgroundColor={color} />,
    ]
  }
  // The tail only where the bubble still sits beside him.
  const hasTail = Math.abs(left - besideLeft) < 0.01
  const edge = onRight ? left - 2 * px : left + width + px
  const tip = onRight ? edge - px : edge + px
  const middle = Math.max(top + 0.3, Math.min(top + tall - 0.3, mouth))
  return (
    <Box width={columns} height={rows}>
      {shapes}
      {slab(2, ink)}
      {hasTail && <Box position="absolute" left={edge} top={middle - 1.5 * py} width={px * 1.1} height={3 * py} backgroundColor={ink} />}
      {hasTail && <Box position="absolute" left={tip} top={middle - 0.5 * py} width={px * 1.1} height={py * 1.1} backgroundColor={ink} />}
      {slab(1, paper)}
      {hasTail && <Box position="absolute" left={edge} top={middle - 0.5 * py} width={px * 1.1} height={py * 1.1} backgroundColor={paper} />}
      {lines.map((line, i) => (
        <Box position="absolute" left={left + 1} top={top + i} width={width} height={1}>
          <Text color={ink} bold>{line}</Text>
        </Box>
      ))}
    </Box>
  )
}

// Splits a line into lines of at most `max` characters, at spaces where it can.
function wrap(text: string, max: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const joined = line ? line + ' ' + word : word
    if (joined.length <= max) line = joined
    else {
      if (line) out.push(line)
      line = word
      while (line.length > max) { out.push(line.slice(0, max)); line = line.slice(max) }
    }
  }
  if (line) out.push(line)
  return out
}
function saying(s: State, now: number): string | null {
  if (s.grab?.isDragged) return null
  if (s.isFalling || now < s.landSayUntil) return LANDING
  const nade = s.nades.at(-1)
  if (nade && now - nade.born < 1600) return nade.kind === 'fire' ? BORED : NADE_SAY
  if (now < s.angryUntil) return DOUBLE
  if (now < s.talkUntil) return s.talkText
  if (now < s.idleUntil) return s.idleText
  return null
}
function act(s: State, now: number, calm: boolean): Act {
  if (s.isFalling || s.grab?.isDragged) return 'fall'
  if (now < s.shootUntil) return Math.floor(s.beat / 2) % 2 ? 'angryA' : 'angryB'
  const nade = s.nades.at(-1)
  if (nade) return now - nade.born < 1600 ? (nade.kind === 'fire' ? 'talk' : now < s.spamUntil ? (Math.floor(s.beat / 2) % 2 ? 'angryA' : 'angryB') : 'angryA') : 'idle'
  if (now < s.angryUntil) return calm || Math.floor(s.beat / 2) % 2 ? 'angryA' : 'angryB'
  if (now < s.talkUntil || now < s.landSayUntil || now < s.idleUntil) return calm || Math.floor(s.beat / 2) % 2 ? 'talk' : 'idle'
  if (s.walkTo !== null) return Math.floor(s.beat / 3) % 2 ? 'walkA' : 'walkB'
  if (now < s.blinkUntil) return 'blink'
  return 'idle'
}
// A slow breath, a pixel up and down; he hops while shouting. Nothing while held or falling.
function bob(s: State, now: number, calm: boolean): number {
  if (calm || s.grab || s.isFalling) return 0
  if (now < s.angryUntil) return s.beat % 3 === 0 ? 1 : 0
  if (s.walkTo !== null) return Math.floor(s.beat / 3) % 2
  return Math.floor(s.beat / 12) % 2
}
function shake(s: State, now: number, calm: boolean): number {
  if (calm) return 0
  if (s.isFalling) return Math.sin(s.beat / 5) * 0.8
  if (now < s.shootUntil) return s.beat % 2 ? 0.5 : -0.3 // recoil
  return now < s.angryUntil ? (s.beat % 2 ? 0.6 : -0.6) : 0
}

export default Bro
