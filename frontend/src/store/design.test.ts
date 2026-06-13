import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useDesignStore } from '../store/design'
import { THEMES } from '../themes/palettes'
import type { PatternType } from '../types'

const createMockAnchor = () => {
  const anchor = {
    href: '',
    download: '',
    click: vi.fn(),
  }
  return anchor as unknown as HTMLAnchorElement
}

beforeEach(() => {
  useDesignStore.setState({
    pattern: 'spiral',
    seed: 42,
    iterations: 200,
    scale: 1.0,
    rotation: 0,
    strokeWidth: 1.5,
    opacity: 0.8,
    bgColor: '#030712',
    palette: THEMES[0].colors,
    width: 800,
    height: 1000,
    svgContent: '',
  })
  vi.clearAllMocks()
})

describe('DesignStore - initial state', () => {
  it('should have correct default values', () => {
    const state = useDesignStore.getState()
    expect(state.pattern).toBe('spiral')
    expect(state.seed).toBe(42)
    expect(state.iterations).toBe(200)
    expect(state.scale).toBe(1.0)
    expect(state.rotation).toBe(0)
    expect(state.strokeWidth).toBe(1.5)
    expect(state.opacity).toBe(0.8)
    expect(state.bgColor).toBe('#030712')
    expect(state.palette).toEqual(THEMES[0].colors)
    expect(state.width).toBe(800)
    expect(state.height).toBe(1000)
    expect(state.svgContent).toBe('')
  })
})

describe('DesignStore - setParam', () => {
  it('should update numeric parameters', () => {
    const { setParam } = useDesignStore.getState()

    setParam('seed', 12345)
    expect(useDesignStore.getState().seed).toBe(12345)

    setParam('iterations', 300)
    expect(useDesignStore.getState().iterations).toBe(300)

    setParam('scale', 2.5)
    expect(useDesignStore.getState().scale).toBe(2.5)

    setParam('rotation', 45)
    expect(useDesignStore.getState().rotation).toBe(45)

    setParam('strokeWidth', 3)
    expect(useDesignStore.getState().strokeWidth).toBe(3)

    setParam('opacity', 0.5)
    expect(useDesignStore.getState().opacity).toBe(0.5)
  })

  it('should update string parameters', () => {
    const { setParam } = useDesignStore.getState()
    setParam('bgColor', '#ffffff')
    expect(useDesignStore.getState().bgColor).toBe('#ffffff')
  })
})

describe('DesignStore - setPattern', () => {
  it('should update pattern type', () => {
    const { setPattern } = useDesignStore.getState()
    const patterns: PatternType[] = ['spiral', 'fractal', 'wave', 'circles', 'noise']

    patterns.forEach(p => {
      setPattern(p)
      expect(useDesignStore.getState().pattern).toBe(p)
    })
  })
})

describe('DesignStore - setTheme', () => {
  it('should update palette for valid theme id', () => {
    const { setTheme } = useDesignStore.getState()

    THEMES.forEach(theme => {
      setTheme(theme.id)
      expect(useDesignStore.getState().palette).toEqual(theme.colors)
    })
  })

  it('should not change palette for invalid theme id', () => {
    const { setTheme } = useDesignStore.getState()
    const originalPalette = useDesignStore.getState().palette
    setTheme('nonexistent-theme')
    expect(useDesignStore.getState().palette).toEqual(originalPalette)
  })
})

describe('DesignStore - randomSeed', () => {
  it('should generate a new random seed within range', () => {
    const { randomSeed } = useDesignStore.getState()
    const originalSeed = useDesignStore.getState().seed

    randomSeed()
    const newSeed = useDesignStore.getState().seed

    expect(newSeed).not.toBe(originalSeed)
    expect(newSeed).toBeGreaterThanOrEqual(0)
    expect(newSeed).toBeLessThanOrEqual(99999)
  })
})

describe('DesignStore - setSvgContent', () => {
  it('should update SVG content', () => {
    const { setSvgContent } = useDesignStore.getState()
    const testSvg = '<svg><rect width="100" height="100" fill="red"/></svg>'

    setSvgContent(testSvg)
    expect(useDesignStore.getState().svgContent).toBe(testSvg)
  })
})

describe('DesignStore - exportSvg', () => {
  it('should create and download SVG file', () => {
    const { setSvgContent, exportSvg } = useDesignStore.getState()
    const testSvg = '<svg xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="red"/></svg>'
    setSvgContent(testSvg)

    const mockAnchor = createMockAnchor()
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor)

    exportSvg()

    expect(createElementSpy).toHaveBeenCalledWith('a')
    expect(mockAnchor.download).toBe('art-42.svg')
    expect(mockAnchor.click).toHaveBeenCalled()
    expect(URL.createObjectURL).toHaveBeenCalled()
    expect(URL.revokeObjectURL).toHaveBeenCalled()

    createElementSpy.mockRestore()
  })

  it('should use correct seed in filename', () => {
    const { setParam, setSvgContent, exportSvg } = useDesignStore.getState()
    setParam('seed', 9999)
    setSvgContent('<svg></svg>')

    const mockAnchor = createMockAnchor()
    const createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor)

    exportSvg()

    expect(mockAnchor.download).toBe('art-9999.svg')

    createElementSpy.mockRestore()
  })
})

describe('DesignStore - exportPng', () => {
  it('should create canvas and trigger PNG download', async () => {
    const { setSvgContent, exportPng } = useDesignStore.getState()
    const testSvg = '<svg xmlns="http://www.w3.org/2000/svg"><rect width="100" height="100" fill="red"/></svg>'
    setSvgContent(testSvg)

    const mockAnchor = createMockAnchor()
    const createElementSpy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: vi.fn().mockReturnValue({
            drawImage: vi.fn(),
          }),
          toBlob: vi.fn().mockImplementation((callback) => {
            callback(new Blob(['fake-png-data'], { type: 'image/png' }))
          }),
        } as unknown as HTMLCanvasElement
      }
      if (tag === 'img') {
        return {
          src: '',
          onload: null as (() => void) | null,
        } as unknown as HTMLImageElement
      }
      return mockAnchor
    })

    exportPng()

    const imgElement = createElementSpy.mock.results.find(
      (r) => r.value && 'onload' in r.value && 'src' in r.value
    )?.value as HTMLImageElement

    expect(imgElement).toBeDefined()
    expect(imgElement.src).toBeTruthy()

    if (imgElement && imgElement.onload) {
      await imgElement.onload({} as Event)
      expect(mockAnchor.click).toHaveBeenCalled()
      expect(mockAnchor.download).toBe('art-42.png')
    }

    createElementSpy.mockRestore()
  })
})
