import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Polyfills leves para APIs de rolagem não implementadas pelo jsdom
if (typeof Element !== 'undefined') {
  if (!Element.prototype.scrollTo) {
    Element.prototype.scrollTo = () => {}
  }
  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {}
  }
}
if (typeof window !== 'undefined' && !window.scrollTo) {
  window.scrollTo = () => {}
}
if (typeof globalThis.CSS === 'undefined') {
  globalThis.CSS = { escape: (s) => String(s).replace(/([^\w-])/g, '\\$1') }
} else if (typeof globalThis.CSS.escape !== 'function') {
  globalThis.CSS.escape = (s) => String(s).replace(/([^\w-])/g, '\\$1')
}

afterEach(() => {
  cleanup()
})
