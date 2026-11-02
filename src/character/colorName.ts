const ANCHORS: Array<[string, [number, number, number]]> = [
  ['red', [224, 32, 32]],
  ['orange', [255, 140, 0]],
  ['yellow', [255, 213, 0]],
  ['green', [46, 158, 79]],
  ['teal', [63, 184, 160]],
  ['blue', [47, 111, 224]],
  ['purple', [138, 63, 208]],
  ['pink', [255, 127, 176]],
  ['brown', [139, 90, 43]],
  ['gray', [136, 136, 136]],
  ['black', [0, 0, 0]],
  ['white', [255, 255, 255]],
]

export function colorName(hex: string): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim())
  if (!m) return 'gray'
  const rgb = [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)]
  let best = 'gray'
  let bestDist = Infinity
  for (const [name, a] of ANCHORS) {
    const d = (rgb[0] - a[0]) ** 2 + (rgb[1] - a[1]) ** 2 + (rgb[2] - a[2]) ** 2
    if (d < bestDist) {
      bestDist = d
      best = name
    }
  }
  return best
}
