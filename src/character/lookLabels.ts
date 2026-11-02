import type { Look } from '../core/types'

/** Option names for each look part, as shown on the Look step and in the text backup. */
export const LOOK_LABELS: { [K in Exclude<keyof Look, 'color'>]: Record<Look[K], string> } = {
  eyes: { round: 'Round eyes', sleepy: 'Sleepy eyes', sparkle: 'Sparkly eyes', dot: 'Dot eyes', wide: 'Wide eyes', visor: 'Visor' },
  head: {
    'round-ears': 'Round ears', 'cat-ears': 'Cat ears', horns: 'Little horns', antenna: 'Antenna',
    'double-antenna': 'Two antennae', leaf: 'Leaf',
  },
  tail: { none: 'No tail', curly: 'Curly tail', zigzag: 'Zigzag tail', fluffy: 'Fluffy tail', spring: 'Springy tail' },
  pattern: { plain: 'Plain', spots: 'Spots', stripes: 'Stripes', belly: 'Light belly' },
  accessory: {
    none: 'None', bow: 'Bow', scarf: 'Scarf', glasses: 'Glasses', beanie: 'Beanie', headphones: 'Headphones',
    backpack: 'Backpack', flower: 'Flower', crown: 'Crown',
  },
}
