// Shah Rukh Khan as Don: spiky hair, aviators, white shirt with the bow tie undone, black
// cummerbund, and both arms thrown wide. A briefcase for his walks.
import type { Look } from './shapes.js'

export const ID = 'srk-don'
export const HOME = 0.62
export const LINES = {
  tap: 'Don ko pakadna mushkil hi nahi, namumkin hai',
  double: 'Itni jaldi kya hai, senorita?',
  angry: 'Don ko gussa mat dilao!',
  walk: 'Police peeche hai, Don chala!',
  dragged: 'Arre, shirt kharab ho jayegi!',
  landing: 'Don ki entry hamesha upar se hoti hai!',
  morning: 'Good morning, senorita!',
  laugh: 'Ha ha ha!',
  water: 'Don bhi paani peeta hai, tum bhi piyo',
  idle: ['Baahein khuli hain, aa jao!', 'Don kabhi late nahi hota', 'Love you all!'],
}
export const LOOK: Look = {
  colors: {
    k: '#43363a', H: '#76605f', b: '#2a1f1f', s: '#dba476', S: '#b57d53', l: '#b2645a',
    K: '#17171d', D: '#5d5d70', g: '#8f91a3', w: '#f7f6f2', h: '#c9ccd6', o: '#f7f6f2', O: '#c9ccd6', t: '#1d1d26', j: '#2b2b38', J: '#4a4a5e',
    c: '#3a3e52', C: '#50556e', u: '#16161c', U: '#7b8099', x: '#8a5530', X: '#5e371d', y: '#e8c34a',
  },
  head: [
    '....H..H.HH..H......',
    '....kH.kkkkkHk.k....',
    '....kkkHkkkHkkkk....',
    '...kkHkkkkHkkkHkk...',
    '...kkkkkkkkkkkkkk...',
    '...kkskksssskskkk...',
    '...kssssssssssssk...',
    '..SksssssssssssskS..',
    '..SssssssssssssssS..',
    '..SssssssssssssssS..',
    '...sssssSSSSsssss...',
    '...ssssssssssssss...',
    '...ssssssssssssss...',
    '...ssssssssssssss...',
    '...SssssssssssssS...',
    '...SssssssssssssS...',
    '....SssssssssssS....',
    '.....SSssssssSS.....',
    '.......SSSSSS.......',
  ],
  torso: [
    '......wwwsswww......',
    '...wwwwtwsswtwwww...',
    'ooowwwwtwwwwtwwwwooo',
    'oOwwwwwtwwhwtwwwwwOo',
    'oOwwwwttwwwwttwwwwOo',
    'oOwwwwttwwhwttwwwwOo',
    'ss.wwwwwwwwwwwwww.ss',
    '.s.wwwwwwwhwwwwww.s.',
    '...jjjjjjjjjjjjjj...',
    '...jjJjjJjjJjjJjj...',
  ],
  brow: '.bbb..bbb.', browY: 6,
  shades: [7, ['gggggggggggggg', '.KDKKK..KDKKK.', '..KKK....KKK..']],
  mouth: ['.......S', '..lllll.', '........'],
  arm: ['..ss.', '.sss.', 'ssss.', '.sss.', '.ooo.', '.oOo.', '.ooo.', 'ooo..', 'oOo..', 'ooo..', '.oo..'],
  bag: { x: -5, y: 25, rows: ['..XXX..', 'xxxxxxx', 'xxxyxxx', 'XXXXXXX', 'xxxxxxx'] },
  hasSpread: true,
  chute: ['#c0392b', '#f7f6f2'],
}
