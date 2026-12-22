// The drawing: Mitron Ji's pixels as small boxes, and what he says in a pixel bubble.
// One tap: "Lavdenya bhojyam!". Two quick taps: puzzled, "Are ye sajjan ko kya takleef hai bhai?".
// Drag him and let go: he floats down on a tricolour parachute. Left alone he strolls along the top
// of the message box and now and then raises a hand and gives a line of a speech; left alone for
// a few minutes, little hearts float up. Tap him again and again and he gets angry: "Abki baar Modi sarkar!".
// Now and then hearts float up for no reason, and he reminds you to drink water, glass in hand.
// Before a stroll he picks up his jhola and announces he is a fakeer; idle, he sometimes giggles. The first tap of each morning gets "Good morning Mitron!".
import type { ClientModule } from 'claude-code'

import { GLASS, GLASS_DX, GLASS_DY, JHOLA, JHOLA_DX, JHOLA_DY, ARM, ARM_DX, ARM_DY, CHUTE, CHUTE_DX, CHUTE_DY, COLORS, FRAMES, H, HEART, W, type Act } from './sprite.js'

export type NetaProps = { homeFromRight: number; greetedDay: string }
type Grab = { dx: number; dy: number; sx: number; sy: number; isDragged: boolean }
type Heart = { x: number; y: number; born: number }
type State = {
  props: NetaProps
  beat: number
  x: number | null // pixels from the left of the region
  lift: number // pixels above the ground
  grab: Grab | null
  isFalling: boolean
  landSayUntil: number
  pending: number | null // when a first tap landed, waiting to see if a second follows
  talkUntil: number
  annoyedUntil: number
  angryUntil: number
  taps: number[] // recent taps, to tell a frenzy of tapping
  fakeerUntil: number // saying the fakeer line, about to set off
  fakeerTo: number | null // where he sets off to once he has said it
  hasJhola: boolean
  blinkUntil: number
  nextBlink: number
  lastTouch: number
  hearts: Heart[]
  nextHeart: number
  loveUntil: number // a little burst of hearts, just because
  nextLove: number
  talkText: string
  greetedDay: string
  idleText: string
  idleUntil: number
  nextIdle: number
  walkTo: number | null
  nextWalk: number
  facing: 1 | -1
  drawn: string
  count: number
}

const TICK = 100
const DOUBLE_MS = 320
const LONELY_MS = 3 * 60_000
const HEART_MS = 2400
const FALL_PER_TICK = 2
const WALK_PER_TICK = 0.6
// One pixel of the pet in cells of the surface, as the other pets use.
const SIZE = { x: 0.36, y: 0.16 }
const PAPER = '#fffaf0'
const INK = '#33302b'
const ANNOYED_PAPER = '#fff1dc'
const ANNOYED_INK = '#a2470a'
const ANGRY_PAPER = '#ffe3dd'
const ANGRY_INK = '#b3261e'
const ANGRY = 'Abki baar Modi sarkar!'
const FAKEER = 'Mai to fakeer aadmi hoon, jhola uthakar chal padunga'
const KHI = 'Khi khi khi!'
const MELONI = 'Meloni ji kahi nazar nahi aarahi'
const PAANI = 'Paani peeti rahiyega devi ji'
// Every few minutes, a burst of hearts for a few seconds.
const LOVE_MS = 4500
const LOVE_MIN_MS = 2 * 60_000
const LOVE_SPAN_MS = 3 * 60_000
// This many taps within FRENZY_MS and he gets angry; every tap after keeps him at it.
const FRENZY_TAPS = 4
const FRENZY_MS = 2000
const ANGRY_MS = 2600
const FAKEER_MS = 4000
const TAP = 'Lavdenya bhojyam!'
const DOUBLE = 'Are ye sajjan ko kya takleef hai bhai?'
const DRAGGED = 'Desh dekh raha hai!'
const LANDING = 'Bhaiyo aur Behno, Mai to chala videsh yatra pe!'
const MORNING = 'Good morning Mitron!'
const IDLE_LINES = ['Sabka saath, sabka vikas!', '70 saal mein kya hua?', 'Main desh nahi jhukne dunga', 'Mitron!', KHI, KHI, PAANI, MELONI, 'Jai Shree Ram!']
const dayOf = (now: number) => new Date(now).toDateString()
const isMorning = (now: number) => { const hour = new Date(now).getHours(); return hour >= 5 && hour < 12 }

// Pixels kept clear at each side for what sticks out of his box (props, flashes), and above
// him for the parachute, so none of it is drawn past the edge of the screen.
const EDGE = 3
const ABOVE = 13
// The speech bubble keeps this far from every edge, in cells, border included.
const MARGIN = 0.8
const r2 = (v: number) => Math.round(v * 100) / 100

const Neta: ClientModule<NetaProps, State> = (props, surface) => {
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
      talkUntil: 0, annoyedUntil: 0, angryUntil: 0, taps: [], fakeerUntil: 0, fakeerTo: null, hasJhola: false, blinkUntil: 0, nextBlink: start + 2500, lastTouch: start, hearts: [], nextHeart: 0, loveUntil: 0, nextLove: start + 60_000 + Math.random() * LOVE_SPAN_MS,
      talkText: TAP, greetedDay: props.greetedDay, idleText: '', idleUntil: 0, nextIdle: start + 20_000 + Math.random() * 25_000,
      walkTo: null, nextWalk: start + 5000, facing: 1, drawn: '', count: 0,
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
          s.landSayUntil = now + 3500
        }
      }
      const isBusy = s.grab !== null || s.isFalling || s.pending !== null || now < s.talkUntil || now < s.annoyedUntil || now < s.angryUntil || now < s.landSayUntil
      if (isBusy) { s.fakeerUntil = 0; s.fakeerTo = null; s.hasJhola = false }
      if (s.fakeerTo !== null && now >= s.fakeerUntil) {
        // Said his piece: off he goes, jhola on his shoulder.
        s.walkTo = s.fakeerTo
        s.fakeerTo = null
      }
      if (isBusy || calm || now < s.idleUntil || now < s.fakeerUntil) {
        s.walkTo = null
      } else if (s.walkTo === null && now > s.nextWalk) {
        const span = maxX()
        const to = Math.max(minX(), Math.min(span, s.x + (Math.random() < 0.5 ? -1 : 1) * (15 + Math.random() * 60)))
        // Every stroll: first the speech, jhola in hand, then the walk.
        s.fakeerTo = to
        s.fakeerUntil = now + FAKEER_MS
        s.hasJhola = true
        s.facing = to < s.x ? -1 : 1
      }
      if (s.walkTo !== null) {
        const gap = s.walkTo - s.x
        s.facing = gap < 0 ? -1 : 1
        if (Math.abs(gap) <= WALK_PER_TICK) {
          s.x = s.walkTo
          s.walkTo = null
          s.hasJhola = false
          s.nextWalk = now + 12_000 + Math.random() * 13_000
        } else {
          s.x += Math.sign(gap) * WALK_PER_TICK
        }
      }
      if (isBusy) {
        s.idleUntil = 0
      } else if (now > s.nextIdle && now >= s.fakeerUntil && s.walkTo === null) {
        // A new line each time, never the same one twice running.
        const lines = IDLE_LINES.filter(l => l !== s.idleText)
        s.idleText = lines[Math.floor(Math.random() * lines.length)]!
        s.idleUntil = now + (s.idleText === KHI ? 2200 : s.idleText === PAANI || s.idleText === MELONI ? 4500 : 3500)
        s.walkTo = null
        s.nextIdle = now + 35_000 + Math.random() * 40_000
      }
      // Looking for her: he turns one way, then the other.
      if (now < s.idleUntil && s.idleText === MELONI && !calm && s.beat % 7 === 0) s.facing = s.facing > 0 ? -1 : 1
      if (s.pending !== null && now - s.pending > DOUBLE_MS) {
        s.pending = null
        s.idleUntil = 0
        const today = dayOf(now)
        const isFirstToday = isMorning(now) && s.greetedDay !== today && s.props.greetedDay !== today
        s.talkText = isFirstToday ? MORNING : TAP
        if (isFirstToday) {
          s.greetedDay = today
          surface.post({ mitronGreetedDay: today })
        }
        s.talkUntil = now + 2000
      }
      if (now > s.nextBlink) {
        s.blinkUntil = now + 160
        s.nextBlink = now + 2500 + Math.random() * 3500
      }
      s.hearts = s.hearts.filter(h0 => now - h0.born < HEART_MS)
      if (now > s.nextLove && !s.grab && !s.isFalling) {
        s.loveUntil = now + LOVE_MS
        s.nextLove = now + LOVE_MIN_MS + Math.random() * LOVE_SPAN_MS
      }
      const isLoving = now < s.loveUntil
      if ((isLoving || now - s.lastTouch > LONELY_MS) && !s.grab && !s.isFalling && now > s.nextHeart) {
        s.hearts.push({ x: s.x + 6 + Math.random() * 8, y: s.lift + H + 1, born: now })
        s.nextHeart = now + (isLoving ? 600 : 1300)
      }

      const key = [act(s, now, calm), s.facing, Math.round(s.x * 2), Math.round(s.lift), bob(s, now, calm), shake(s, now, calm), saying(s, now),
        s.hearts.length ? s.beat : 0].join(' ')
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
          s.annoyedUntil = 0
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
          else s.landSayUntil = now + 3500
        } else if (e.type === 'up') {
          s.taps = [...s.taps.filter(t => now - t < FRENZY_MS), now]
          if (s.taps.length >= FRENZY_TAPS || now < s.angryUntil) {
            // Tapped again and again: he loses it, and every tap keeps him going.
            s.angryUntil = now + ANGRY_MS
            s.pending = null
            s.talkUntil = 0
            s.annoyedUntil = 0
            s.idleUntil = 0
          } else if (s.pending !== null && now - s.pending <= DOUBLE_MS) {
            s.pending = null
            s.talkUntil = 0
            s.idleUntil = 0
            s.annoyedUntil = now + 3200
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
  const isAnnoyed = which === 'annoyedA' || which === 'annoyedB'
  const isAngry = which === 'angryA' || which === 'angryB'
  // Clamped once more where he is drawn, so a shake, a breath or a hop never takes him past an edge.
  const x0 = Math.max(minX(), Math.min(maxX(), s.x + shake(s, now, calm)))
  const top0 = Math.max(0, Math.min(sky() - H, sky() - H - s.lift - bob(s, now, calm)))

  const flip = s.facing < 0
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
  if (s.hasJhola && which !== 'fall') for (const [x, y, wide, tall, color] of JHOLA) shapes.push(own(x + JHOLA_DX, y + JHOLA_DY, wide, tall, color))
  if (which === 'wave' || isAngry) for (const [x, y, wide, tall, color] of ARM) shapes.push(own(x + ARM_DX, y + ARM_DY, wide, tall, color))
  if (which === 'wave' && now < s.idleUntil && s.idleText === PAANI) for (const [x, y, wide, tall, color] of GLASS) shapes.push(own(x + GLASS_DX, y + GLASS_DY, wide, tall, color))
  for (const heart of s.hearts) {
    const age = (now - heart.born) / HEART_MS
    const hx = heart.x + Math.sin(age * 6 + heart.born) * 1.5
    const hy = sky() - heart.y - age * 18 - 4
    if (hy < 0) continue
    for (const [x, y, wide, tall, color] of HEART) shapes.push(pixel(hx + x, hy + y, wide, tall, color))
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
  const mouth = (top0 + 12) * py
  const top = Math.max(MARGIN, Math.min(rows - MARGIN - tall, mouth - tall / 2))
  const paper = isAngry ? ANGRY_PAPER : isAnnoyed ? ANNOYED_PAPER : PAPER
  const ink = isAngry ? ANGRY_INK : isAnnoyed ? ANNOYED_INK : INK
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
  if (s.grab?.isDragged) return DRAGGED
  if (s.isFalling || now < s.landSayUntil) return LANDING
  if (now < s.angryUntil) return ANGRY
  if (now < s.annoyedUntil) return DOUBLE
  if (now < s.talkUntil) return s.talkText
  if (now < s.idleUntil) return s.idleText
  if (now < s.fakeerUntil) return FAKEER
  return null
}
function act(s: State, now: number, calm: boolean): Act {
  if (s.isFalling || s.grab?.isDragged) return 'fall'
  if (now < s.angryUntil) return calm || Math.floor(s.beat / 2) % 2 ? 'angryA' : 'angryB'
  // Glass held up the whole time he reminds you, so it doesn't flicker.
  if (now < s.idleUntil && s.idleText === PAANI) return 'wave'
  if (now < s.idleUntil && s.idleText === KHI) return calm || Math.floor(s.beat / 2) % 2 ? 'laughA' : 'laughB'
  if (now < s.annoyedUntil) return calm || Math.floor(s.beat / 3) % 2 ? 'annoyedA' : 'annoyedB'
  // Speeches and the morning greeting come with a raised hand.
  if (now < s.idleUntil || (now < s.talkUntil && s.talkText === MORNING)) return calm || Math.floor(s.beat / 3) % 2 ? 'wave' : 'talk'
  if (now < s.talkUntil || now < s.landSayUntil || now < s.fakeerUntil) return calm || Math.floor(s.beat / 2) % 2 ? 'talk' : 'idle'
  if (s.walkTo !== null) return Math.floor(s.beat / 3) % 2 ? 'walkA' : 'walkB'
  if (now < s.blinkUntil) return 'blink'
  return 'idle'
}
// A slow breath, a pixel up and down. Nothing while held or falling.
function bob(s: State, now: number, calm: boolean): number {
  if (calm || s.grab || s.isFalling) return 0
  if (now < s.angryUntil) return s.beat % 3 === 0 ? 1 : 0
  if (now < s.idleUntil && s.idleText === KHI) return Math.floor(s.beat / 2) % 2
  if (s.walkTo !== null) return Math.floor(s.beat / 3) % 2
  return Math.floor(s.beat / 12) % 2
}
// A sideways head-shake while he asks what the problem is.
function shake(s: State, now: number, calm: boolean): number {
  if (calm) return 0
  if (s.isFalling) return Math.sin(s.beat / 5) * 0.8
  if (now < s.angryUntil) return s.beat % 2 ? 0.6 : -0.6
  return now < s.annoyedUntil ? (Math.floor(s.beat / 2) % 2 ? 0.4 : -0.4) : 0
}

export default Neta
