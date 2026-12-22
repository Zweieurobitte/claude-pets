// MC Stan: twisted hair, narrow dark glasses low on his nose, goatee, silver chains over a black
// tee with silver sparkles. A mic in his raised hand, and a boombox for his walks.
import type { Look } from './shapes.js'

export const ID = 'mc-stan'
export const HOME = 0.12 // where he starts, from the left (0) to the right (1)
export const LINES = {
  tap: 'Aye, kya bolti company?',
  double: 'Shemdiiii',
  angry: 'Shana ban raha hai kya laude',
  walk: '', // walks off without a word
  dragged: 'Ye kya karrela hai tu?',
  landing: 'Seedha basti mein landing, broo!',
  firstTap: 'Kya bolti public', // the first tap of each day, whatever the hour
  laugh: 'P Town baby',
  water: 'Le paani pee Laude',
  idle: ['Kya bolti public?', 'Teri me kiiii', 'Tera ghar jayinga isme', 'Basti ka hasti broo', 'Haq say'],
}
export const LOOK: Look = {
  colors: {
    k: '#46363a', H: '#7d6462', b: '#241a1a', s: '#b27a4c', S: '#8d5a34', l: '#a5574e', i: '#2a1a12',
    K: '#101015', D: '#4b4b5c', n: '#3d3d4b', N: '#d5d9e6', o: '#3d3d4b', O: '#2c2c38', g: '#eef1f7', G: '#a4adc0', q: '#7fe0a0',
    c: '#7d89a8', C: '#626d8b', u: '#f1f1f4', U: '#d8433a', x: '#b23a48', y: '#ffd166',
  },
  head: [
    '...HH..HH..HH..HH...',
    '...kk..kk..kk..kk...',
    '...kkkkkkkkkkkkkk...',
    '..kkkHkkHkkHkkkkkk..',
    '..kkksssssssssskkk..',
    '..kksssssssssssskk..',
    '...kssssssssssssk...',
    '..SksssssssssssskS..',
    '..SssssssssssssssS..',
    '..SssssssssssssssS..',
    '...sssssssssssssS...',
    '...ssssssSSssssss...',
    '...ssssssssssssss...',
    '...ssssssssssssss...',
    '...SssssssssssssS...',
    '...SssssssssssssS...',
    '....SssssssssssS....',
    '.....SSssssssSS.....',
    '.......SSSSSS.......',
  ],
  torso: [
    '......nGgssgGn......',
    '...nnnngGggGgnnnn...',
    'oooNnNnnGggGnnNnNooo',
    'oOnnNnNnngGnnNnNnnOo',
    'oOnNnNnnqqqqnnNnNnOo',
    'ssnnNnnnnGgnnnnNnnss',
    'ssnNnnngggggnnnnNnss',
    'ssnnNnnnnggnnnnNnnss',
    '...nNnnnnnnnnnnNn...',
    '...nnnnnnnnnnnnnn...',
  ],
  brow: 'bbbb..bbbb', browY: 5, eyes: 'eiie..eiie',
  shades: [8, ['KKKKKKKKKKKKKK', '.KDKKK..KDKKK.', '.KKKKK..KKKKK.']],
  mouth: ['...ll...', '..llll..', '...ll...'],
  beard: ['...kk...', '..kkkk..', '...kk...'],
  arm: ['..ss.', '.sss.', 'ssss.', '.gGg.', '.sss.', '.sSs.', '.sss.', 'sss..', 'ooo..', 'oOo..', '.oo..'],
  raised: ['GgG', 'gGg', 'GgG', '.K.', '.K.'],
  bag: { x: -5, y: 24, rows: ['.GGGGG.', 'xxxxxxx', 'xKKxKKx', 'xKyxKyx', 'xKKxKKx', 'xxxxxxx'] },
  chute: ['#7b4bd8', '#eef1f7'],
}
