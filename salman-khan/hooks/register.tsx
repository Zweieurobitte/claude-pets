import type { Register } from 'claude-code'

import { ID } from './look.js'
import type { PetProps } from './pet.js'

// His region spans the chat pane above the message box, so he can be dragged across it.
const TALLEST = 30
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
    const data = e.data as { greetedDay?: string } | null
    if (typeof data?.greetedDay === 'string') {
      greetedDay = data.greetedDay
      await $.store.set('greetedDay', greetedDay)
    }
    return next(e)
  })

  on('ui.render', { component: 'BesidePrompt' }, async ($, e, next) => {
    if (e.surface !== 'desktop') return next(e)
    const { floatColumns, floatRows } = e.props
    if (floatColumns - 2 * SIDE < 24 || floatRows < 7) return next(e)
    const tall = Math.min(TALLEST, floatRows)
    const { Box, Client } = $.ui.resolve(e)
    const props: PetProps = { greetedDay }

    return (
      <Box width={0} height={0}>
        <Box position="absolute" anchor="above" right={SIDE} width={floatColumns - 2 * SIDE} height={tall}>
          <Client key={ID} module="./pet.tsx" props={props} width="100%" height="100%" />
        </Box>
      </Box>
    )
  })
}
