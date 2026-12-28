const LAST_READ_KEY = 'ohb:last-read'
const FONT_SIZE_KEY = 'ohb:font-size'

export const MIN_FONT_SIZE = 16
export const MAX_FONT_SIZE = 32
export const DEFAULT_FONT_SIZE = 20
export const MIN_FONT_LEVEL = 1
export const MAX_FONT_LEVEL = 10
export const DEFAULT_FONT_LEVEL = 3
export const FONT_SIZE_STEPS = [16, 18, 20, 21, 23, 25, 27, 28, 30, 32]

export function clampFontSize(size) {
  return Math.min(MAX_FONT_SIZE, Math.max(MIN_FONT_SIZE, Math.round(size)))
}

export function clampFontLevel(level) {
  return Math.min(MAX_FONT_LEVEL, Math.max(MIN_FONT_LEVEL, Math.round(level)))
}

export function fontSizeForLevel(level) {
  return FONT_SIZE_STEPS[clampFontLevel(level) - 1]
}

export function fontLevelForSize(size) {
  const px = clampFontSize(size)
  let bestLevel = DEFAULT_FONT_LEVEL
  let bestDiff = Infinity
  FONT_SIZE_STEPS.forEach((step, index) => {
    const diff = Math.abs(step - px)
    if (diff < bestDiff) {
      bestDiff = diff
      bestLevel = index + 1
    }
  })
  return bestLevel
}

export function loadLastRead() {
  try {
    const raw = localStorage.getItem(LAST_READ_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveLastRead(position) {
  localStorage.setItem(LAST_READ_KEY, JSON.stringify(position))
}

export function loadFontSize() {
  const value = Number(localStorage.getItem(FONT_SIZE_KEY))
  const size = Number.isFinite(value) ? value : DEFAULT_FONT_SIZE
  const next = fontSizeForLevel(fontLevelForSize(size))
  if (String(next) !== localStorage.getItem(FONT_SIZE_KEY)) {
    localStorage.setItem(FONT_SIZE_KEY, String(next))
  }
  return next
}

export function saveFontSize(size) {
  localStorage.setItem(FONT_SIZE_KEY, String(fontSizeForLevel(fontLevelForSize(size))))
}

export function applyFontSize(size) {
  const next = fontSizeForLevel(fontLevelForSize(size))
  document.documentElement.style.setProperty('--reader-size', `${next}px`)
  return next
}
