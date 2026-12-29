const DB_NAME = 'ohb'
const DB_VERSION = 1
const STORE = 'highlights'

export const HIGHLIGHT_COLORS = [
  { id: 'yellow', label: '노랑', value: '#f5d76e' },
  { id: 'green', label: '초록', value: '#8fce7a' },
  { id: 'blue', label: '파랑', value: '#7eb6e8' },
  { id: 'pink', label: '분홍', value: '#f0a0b8' },
  { id: 'orange', label: '주황', value: '#f0b27a' },
]

const COLOR_IDS = new Set(HIGHLIGHT_COLORS.map((color) => color.id))

let dbPromise = null

function nowIso() {
  return new Date().toISOString()
}

function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }

  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION)
      request.onupgradeneeded = () => {
        const db = request.result
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: 'id' })
        }
      }
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => {
        dbPromise = null
        reject(request.error)
      }
    })
  }
  return dbPromise
}

function withStore(mode, work) {
  return openDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const tx = db.transaction(STORE, mode)
        const store = tx.objectStore(STORE)
        let result
        try {
          result = work(store)
        } catch (error) {
          reject(error)
          return
        }
        tx.oncomplete = () => resolve(result?.result !== undefined ? result.result : result)
        tx.onerror = () => reject(tx.error)
        tx.onabort = () => reject(tx.error)
      }),
  )
}

function isActive(highlight) {
  return !highlight?.deletedAt
}

function rangesOverlap(aStart, aEnd, bStart, bEnd) {
  return aStart <= bEnd && bStart <= aEnd
}

function normalizeHighlight(raw, { keepId = true } = {}) {
  if (!raw || typeof raw !== 'object') return null

  const bookId = Number(raw.bookId)
  const chapter = Number(raw.chapter)
  const startVerse = Number(raw.startVerse)
  const endVerse = Number(raw.endVerse)
  const color = String(raw.color || '')

  if (!Number.isInteger(bookId) || bookId < 1) return null
  if (!Number.isInteger(chapter) || chapter < 1) return null
  if (!Number.isInteger(startVerse) || startVerse < 1) return null
  if (!Number.isInteger(endVerse) || endVerse < startVerse) return null
  if (!COLOR_IDS.has(color)) return null

  const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt : nowIso()
  const updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : createdAt
  const deletedAt = typeof raw.deletedAt === 'string' ? raw.deletedAt : null
  const id = keepId && typeof raw.id === 'string' && raw.id ? raw.id : createId()

  return {
    id,
    bookId,
    chapter,
    startVerse,
    endVerse,
    color,
    createdAt,
    updatedAt,
    deletedAt,
  }
}

function stamp(highlight) {
  return Date.parse(highlight.updatedAt || highlight.deletedAt || highlight.createdAt || 0) || 0
}

export function highlightColorValue(colorId) {
  return HIGHLIGHT_COLORS.find((color) => color.id === colorId)?.value || HIGHLIGHT_COLORS[0].value
}

export function highlightLabel(highlight) {
  if (highlight.startVerse === highlight.endVerse) return String(highlight.startVerse)
  return `${highlight.startVerse}-${highlight.endVerse}`
}

export async function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist) await navigator.storage.persist()
  } catch {
    // Persistence is best-effort; local save still works without it.
  }
}

export async function loadHighlights({ includeDeleted = false } = {}) {
  const rows = await withStore('readonly', (store) => store.getAll())
  const highlights = (rows || []).map((row) => normalizeHighlight(row)).filter(Boolean)
  return includeDeleted ? highlights : highlights.filter(isActive)
}

export async function loadChapterHighlights(bookId, chapter) {
  const highlights = await loadHighlights()
  return highlights
    .filter((highlight) => highlight.bookId === Number(bookId) && highlight.chapter === Number(chapter))
    .sort((a, b) => a.startVerse - b.startVerse || a.endVerse - b.endVerse || stamp(a) - stamp(b))
}

export async function addHighlight({ bookId, chapter, startVerse, endVerse, color }) {
  const highlight = normalizeHighlight(
    {
      id: createId(),
      bookId,
      chapter,
      startVerse: Math.min(startVerse, endVerse),
      endVerse: Math.max(startVerse, endVerse),
      color,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      deletedAt: null,
    },
    { keepId: true },
  )
  if (!highlight) throw new Error('하이라이트를 저장할 수 없습니다.')

  await withStore('readwrite', (store) => store.put(highlight))
  await requestPersistentStorage()
  return highlight
}

export async function deleteHighlightsOverlapping({ bookId, chapter, startVerse, endVerse }) {
  const start = Math.min(startVerse, endVerse)
  const end = Math.max(startVerse, endVerse)
  const current = await loadChapterHighlights(bookId, chapter)
  const targets = current.filter((highlight) =>
    rangesOverlap(highlight.startVerse, highlight.endVerse, start, end),
  )
  if (!targets.length) return []

  const deletedAt = nowIso()
  await withStore('readwrite', (store) => {
    targets.forEach((highlight) => {
      store.put({
        ...highlight,
        deletedAt,
        updatedAt: deletedAt,
      })
    })
  })
  return targets.map((highlight) => highlight.id)
}

export async function exportHighlightBackup() {
  const highlights = await loadHighlights({ includeDeleted: true })
  return {
    app: 'ourHolyBible',
    version: 1,
    exportedAt: nowIso(),
    highlights,
  }
}

export async function importHighlightBackup(payload) {
  const source = typeof payload === 'string' ? JSON.parse(payload) : payload
  if (!source || source.app !== 'ourHolyBible' || !Array.isArray(source.highlights)) {
    throw new Error('ourHolyBible 하이라이트 파일이 아닙니다.')
  }

  const incoming = source.highlights.map((row) => normalizeHighlight(row)).filter(Boolean)
  const existing = await loadHighlights({ includeDeleted: true })
  const byId = new Map(existing.map((highlight) => [highlight.id, highlight]))

  let imported = 0
  await withStore('readwrite', (store) => {
    incoming.forEach((highlight) => {
      const current = byId.get(highlight.id)
      if (current && stamp(current) > stamp(highlight)) return
      store.put(highlight)
      imported += 1
    })
  })
  await requestPersistentStorage()
  return imported
}

export function downloadHighlightBackup(backup) {
  const blob = new Blob([`${JSON.stringify(backup, null, 2)}\n`], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'ourHolyBible-highlights.json'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
