import type { Register } from 'claude-code'

import type { NetaProps } from './pet.js'

// Mitron Ji's region spans the chat pane above the message box, so he can be dragged across it;
// he starts further left than Balaclava Bro so the two don't stand on each other.
const HOME_FROM_RIGHT = 150
const TALLEST = 30
// Rows at the top of the free space that the window's top bar covers: the region stops below them,
// so he cannot be dragged up under the bar and out of sight.
const TOP_BAR = 4
// Columns kept clear at the left and right of the chat pane, whose very edges the window
// covers, so he cannot be dragged off either side.
const SIDE = 3

export const register: Register = on => {
  // The day he last said good morning, kept across sessions so it is once a morning.
  let greetedDay = ''
  on('session.start', async ($, e, next) => {
    greetedDay = String((await $.store.get('greetedDay')) ?? '')
    return next(e)
  })
  on('ui.message', async ($, e, next) => {
    const data = e.data as { mitronGreetedDay?: string } | null
    if (typeof data?.mitronGreetedDay === 'string') {
      greetedDay = data.mitronGreetedDay
      await $.store.set('greetedDay', greetedDay)
    }
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop') return next(e)
    const { floatColumns, floatRows } = e.props
    if (floatColumns - 2 * SIDE < 24 || floatRows < 7) return next(e)
    // Clear of the top bar where there is room for it; when space is tight, the gap shrinks
    // rather than the pet vanishing.
    const tall = Math.min(floatRows, Math.max(7, Math.min(TALLEST, floatRows - TOP_BAR)))
    const { Box, Client } = $.ui.resolve(e)
    const props: NetaProps = { homeFromRight: HOME_FROM_RIGHT, greetedDay }

    return (
      <Box width={0} height={0}>
        <Box position="absolute" anchor="above" right={SIDE} width={floatColumns - 2 * SIDE} height={tall}>
          <Client key="mitron" module="./pet.tsx" props={props} width="100%" height="100%" />
        </Box>
      </Box>
    )
  })
}
