import '@testing-library/jest-dom'

global.URL.createObjectURL = vi.fn(() => 'blob:test-url')
global.URL.revokeObjectURL = vi.fn()

global.Blob = vi.fn().mockImplementation((content, options) => ({
  content,
  options,
  size: content.reduce((acc: number, c: string) => acc + c.length, 0),
  type: options?.type || '',
}))
