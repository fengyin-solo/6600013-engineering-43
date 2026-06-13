import { describe, it, expect } from 'vitest'
import {
  createRng,
  generateSpiral,
  generateFractal,
  generateWave,
  generateCircles,
  generateNoise,
} from '../generators/patterns'

const TEST_PALETTE = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff']
const W = 800
const H = 1000

describe('createRng (seeded PRNG)', () => {
  it('should produce deterministic output for the same seed', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const results1 = Array.from({ length: 10 }, () => rng1())
    const results2 = Array.from({ length: 10 }, () => rng2())
    expect(results1).toEqual(results2)
  })

  it('should produce different output for different seeds', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(123)
    expect(rng1()).not.toBe(rng2())
  })

  it('should return values in [0, 1)', () => {
    const rng = createRng(42)
    for (let i = 0; i < 100; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })
})

describe('generateSpiral', () => {
  it('should generate valid SVG path content', () => {
    const rng = createRng(42)
    const result = generateSpiral(W, H, 100, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect(result).toContain('<path')
    expect(result).toContain('d="')
    expect(result).toContain('stroke="#')
    expect(result).toContain('opacity="0.8"')
    expect(result).toContain('stroke-width="1.5"')
  })

  it('should be deterministic with same seed', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const result1 = generateSpiral(W, H, 100, 1, TEST_PALETTE, rng1, 1.5, 0.8)
    const result2 = generateSpiral(W, H, 100, 1, TEST_PALETTE, rng2, 1.5, 0.8)
    expect(result1).toBe(result2)
  })

  it('should use palette colors', () => {
    const rng = createRng(42)
    const result = generateSpiral(W, H, 100, 1, TEST_PALETTE, rng, 1.5, 0.8)
    TEST_PALETTE.forEach(color => {
      expect(result).toContain(color)
    })
  })
})

describe('generateFractal', () => {
  it('should generate valid SVG line content', () => {
    const rng = createRng(42)
    const result = generateFractal(W, H, 100, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect(result).toContain('<line')
    expect(result).toContain('x1="')
    expect(result).toContain('y1="')
    expect(result).toContain('x2="')
    expect(result).toContain('y2="')
  })

  it('should generate tree structure from bottom center', () => {
    const rng = createRng(42)
    const result = generateFractal(W, H, 100, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect(result).toContain(`x1="${(W / 2).toFixed(1)}"`)
    expect(result).toContain(`y1="${(H * 0.85).toFixed(1)}"`)
  })

  it('should be deterministic with same seed', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const result1 = generateFractal(W, H, 100, 1, TEST_PALETTE, rng1, 1.5, 0.8)
    const result2 = generateFractal(W, H, 100, 1, TEST_PALETTE, rng2, 1.5, 0.8)
    expect(result1).toBe(result2)
  })
})

describe('generateWave', () => {
  it('should generate layered wave paths', () => {
    const rng = createRng(42)
    const result = generateWave(W, H, 100, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect(result).toContain('<path')
    expect(result).toContain('M0,')
    expect(result).toContain(' L')
  })

  it('should generate multiple layers based on iterations', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const resultFew = generateWave(W, H, 30, 1, TEST_PALETTE, rng1, 1.5, 0.8)
    const resultMany = generateWave(W, H, 200, 1, TEST_PALETTE, rng2, 1.5, 0.8)
    expect((resultMany.match(/<path/g) || []).length).toBeGreaterThan(
      (resultFew.match(/<path/g) || []).length
    )
  })

  it('should be deterministic with same seed', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const result1 = generateWave(W, H, 100, 1, TEST_PALETTE, rng1, 1.5, 0.8)
    const result2 = generateWave(W, H, 100, 1, TEST_PALETTE, rng2, 1.5, 0.8)
    expect(result1).toBe(result2)
  })
})

describe('generateCircles', () => {
  it('should generate circle elements', () => {
    const rng = createRng(42)
    const result = generateCircles(W, H, 50, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect(result).toContain('<circle')
    expect(result).toContain('cx="')
    expect(result).toContain('cy="')
    expect(result).toContain('r="')
    expect(result).toContain('fill="none"')
  })

  it('should generate specified number of circles (roughly)', () => {
    const rng = createRng(42)
    const result = generateCircles(W, H, 50, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect((result.match(/<circle/g) || []).length).toBe(50)
  })

  it('should be deterministic with same seed', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const result1 = generateCircles(W, H, 50, 1, TEST_PALETTE, rng1, 1.5, 0.8)
    const result2 = generateCircles(W, H, 50, 1, TEST_PALETTE, rng2, 1.5, 0.8)
    expect(result1).toBe(result2)
  })
})

describe('generateNoise', () => {
  it('should generate line elements', () => {
    const rng = createRng(42)
    const result = generateNoise(W, H, 100, 1, TEST_PALETTE, rng, 1.5, 0.8)
    expect(result).toContain('<line')
    expect(result).toContain('x1="')
    expect(result).toContain('y1="')
    expect(result).toContain('x2="')
    expect(result).toContain('y2="')
  })

  it('should be deterministic with same seed', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const result1 = generateNoise(W, H, 100, 1, TEST_PALETTE, rng1, 1.5, 0.8)
    const result2 = generateNoise(W, H, 100, 1, TEST_PALETTE, rng2, 1.5, 0.8)
    expect(result1).toBe(result2)
  })

  it('should vary output with different scale', () => {
    const rng1 = createRng(42)
    const rng2 = createRng(42)
    const resultSmall = generateNoise(W, H, 100, 0.5, TEST_PALETTE, rng1, 1.5, 0.8)
    const resultLarge = generateNoise(W, H, 100, 2, TEST_PALETTE, rng2, 1.5, 0.8)
    expect(resultSmall).not.toBe(resultLarge)
  })
})
