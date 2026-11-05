import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Creature } from '../../src/character/Creature'
import { CreatureBoundary } from '../../src/character/CreatureBoundary'
import { accent, faceInk } from '../../src/character/parts'
import { makeSetup } from '../helpers/makeSetup'

describe('Creature', () => {
  it('has no name tag at hatchling', () => {
    const { container } = render(<Creature setup={makeSetup()} stage="hatchling" />)
    expect(container.querySelector('[data-layer="nameTag"]')).toBeNull()
  })
  it('shows the cleaned name at kid', () => {
    const { container } = render(<Creature setup={makeSetup({ name: '  Ju{no} ' })} stage="kid" />)
    const tags = container.querySelectorAll('[data-layer="nameTag"]')
    expect(tags).toHaveLength(1)
    expect(tags[0].textContent).toBe('Ju(no)')
  })
  it('sets traits and accessibility attributes', () => {
    const s = makeSetup({ personality: { tone: 'playful', length: 'detailed', directness: 'blunt' } })
    const { container } = render(<Creature setup={s} />)
    const svg = container.querySelector('svg')!
    expect(svg).toHaveClass('creature')
    expect(svg).toHaveAttribute('data-stage', 'grown')
    expect(svg).toHaveAttribute('role', 'img')
    expect(svg.style.getPropertyValue('--bounce-duration')).toBe('0.8s')
    expect(svg.style.getPropertyValue('--eye-scale')).toBe('1.15')
    expect(svg.style.getPropertyValue('--bubble-scale')).toBe('1.3')
  })
  it('renders sparkles once grown and a glow at ready', () => {
    expect(render(<Creature setup={makeSetup()} stage="kid" />).container.querySelectorAll('[data-sparkle]')).toHaveLength(0)
    const { container } = render(<Creature setup={makeSetup()} stage="ready" />)
    expect(container.querySelectorAll('[data-sparkle]')).toHaveLength(3)
    expect(container.querySelector('[data-layer="glow"]')).not.toBeNull()
  })
})

describe('Creature layers', () => {
  it('puts the eye scale inline so exports keep it', () => {
    const { container } = render(<Creature setup={makeSetup()} />)
    const eyes = container.querySelector('.creature-eyes') as SVGElement
    expect(eyes.style.transform).toBe('scaleY(var(--eye-scale))')
    expect(eyes.style.transformOrigin).toBe('center')
  })
  it('orders layers back to front at ready', () => {
    const { container } = render(<Creature setup={makeSetup()} stage="ready" />)
    const layers = [...container.querySelector('.creature-bob')!.children].map((c) => c.getAttribute('data-layer'))
    expect(layers).toEqual([
      'glow', 'tail', 'body', 'eyes', 'brows', 'mouth', 'head', 'arms', 'accessory', 'badge', 'nameTag', 'bubble', 'sparkles',
    ])
  })
})

describe('stage poses', () => {
  it.each(['blob', 'robot'] as const)('%s hatchling sits in its cracked shell, later stages do not', (body) => {
    const at = (stage: 'hatchling' | 'sprout') => render(<Creature setup={makeSetup({ body })} stage={stage} />).container
    expect(at('hatchling').querySelector('[data-layer="shell"]')).not.toBeNull()
    expect(at('sprout').querySelector('[data-layer="shell"]')).toBeNull()
  })
  it.each(['blob', 'robot'] as const)('%s waves only when ready, and not in picker thumbnails', (body) => {
    const wave = (stage: 'grown' | 'ready', thumb?: string) =>
      render(<Creature setup={makeSetup({ body })} stage={stage} thumb={thumb} />).container.querySelector('[data-wave]')
    expect(wave('ready')).not.toBeNull()
    expect(wave('grown')).toBeNull()
    expect(wave('ready', '0 0 512 512')).toBeNull()
  })
})

describe('CreatureBoundary', () => {
  it('falls back to a static image', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Bomb = () => {
      throw new Error('boom')
    }
    render(
      <CreatureBoundary body="robot">
        <Bomb />
      </CreatureBoundary>,
    )
    const img = screen.getByAltText('Your creature (simple picture)')
    expect(img).toHaveAttribute('src', '/fallback/robot.svg')
  })
})

describe('art colors', () => {
  it('accent darkens light colors, lightens dark ones, and gives near-white bodies green', () => {
    expect(accent('#7FC8A9')).toBe('#5b907a')
    expect(accent('#24346b')).toBe('#7c85a6')
    expect(accent('#fbf6ea')).toBe('#a9d86e')
  })
  it('face is light on the robot screen and on dark blobs, dark on light blobs', () => {
    expect(faceInk('robot', '#fbf6ea')).toBe('#72e4f2')
    expect(faceInk('blob', '#fbf6ea')).toBe('#1f1f26')
    expect(faceInk('blob', '#24346b')).toBe('#fbf6ea')
  })
  it('a dark blob draws its eyes in the light face color', () => {
    const { container } = render(<Creature setup={makeSetup({ look: { ...makeSetup().look, color: '#24346b' } })} />)
    expect(container.querySelector('[data-layer="eyes"] ellipse')).toHaveAttribute('fill', '#fbf6ea')
  })
})

describe('smooth growth', () => {
  it('body and parts carry the stage size as an animatable inline transform', () => {
    const { container } = render(<Creature setup={makeSetup()} stage="sprout" />)
    const body = container.querySelector('[data-layer="body"]') as SVGElement
    expect(body.style.transform).toBe('translate(256px, 460px) scale(0.65) translate(-256px, -460px)')
    expect(body.style.transition).toContain('transform')
    const eyes = container.querySelector('[data-layer="eyes"]') as SVGElement
    expect(eyes.style.transform).toMatch(/scale\(0\.65\)/)
  })
  it('parts that arrive later fade in', () => {
    const { container } = render(<Creature setup={makeSetup()} stage="ready" />)
    for (const layer of ['mouth', 'arms', 'badge', 'nameTag', 'bubble']) {
      expect(container.querySelector(`[data-layer="${layer}"]`)).toHaveClass('creature-in')
    }
  })
})

describe('framing', () => {
  it('the camera zooms in on small stages and not at full size', () => {
    const cam = (stage: 'hatchling' | 'grown') =>
      (render(<Creature setup={makeSetup()} stage={stage} />).container.querySelector('.creature-camera') as SVGElement).style.transform
    expect(cam('hatchling')).toMatch(/scale\(1\.49/)
    expect(cam('grown')).toMatch(/scale\(1\)/)
  })
  it('frame crops the picture and thumb draws a still close-up without the speech bubble', () => {
    const framed = render(<Creature setup={makeSetup()} frame="0 96 512 404" />).container.querySelector('svg')!
    expect(framed).toHaveAttribute('viewBox', '0 96 512 404')
    const thumb = render(<Creature setup={makeSetup()} stage="grown" thumb="100 100 200 200" />).container.querySelector('svg')!
    expect(thumb).toHaveClass('creature-thumb')
    expect(thumb).toHaveAttribute('viewBox', '100 100 200 200')
    expect(thumb.querySelector('[data-layer="bubble"]')).toBeNull()
  })
})
