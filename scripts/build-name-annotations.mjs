import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const biblePath = path.join(root, 'public/bible/krv.json')
const peoplePath = path.join(root, 'data/source/people-ko.json')
const placesPath = path.join(root, 'data/source/places-ko.json')
const outPath = path.join(root, 'public/bible/krv-names.json')

const OSIS_TO_BOOK = {
  Gen: 1,
  Exod: 2,
  Lev: 3,
  Num: 4,
  Deut: 5,
  Josh: 6,
  Judg: 7,
  Ruth: 8,
  '1Sam': 9,
  '2Sam': 10,
  '1Kgs': 11,
  '2Kgs': 12,
  '1Chr': 13,
  '2Chr': 14,
  Ezra: 15,
  Neh: 16,
  Esth: 17,
  Job: 18,
  Ps: 19,
  Prov: 20,
  Eccl: 21,
  Song: 22,
  Isa: 23,
  Jer: 24,
  Lam: 25,
  Ezek: 26,
  Dan: 27,
  Hos: 28,
  Joel: 29,
  Amos: 30,
  Obad: 31,
  Jonah: 32,
  Mic: 33,
  Nah: 34,
  Hab: 35,
  Zeph: 36,
  Hag: 37,
  Zech: 38,
  Mal: 39,
  Matt: 40,
  Mark: 41,
  Luke: 42,
  John: 43,
  Acts: 44,
  Rom: 45,
  '1Cor': 46,
  '2Cor': 47,
  Gal: 48,
  Eph: 49,
  Phil: 50,
  Col: 51,
  '1Thess': 52,
  '2Thess': 53,
  '1Tim': 54,
  '2Tim': 55,
  Titus: 56,
  Phlm: 57,
  Heb: 58,
  Jas: 59,
  '1Pet': 60,
  '2Pet': 61,
  '1John': 62,
  '2John': 63,
  '3John': 64,
  Jude: 65,
  Rev: 66,
}

const ALIASES = {
  예수님: ['예수'],
  성령님: ['성령'],
  아브라함: ['아브람'],
  사라: ['사래'],
}

const EXTRA_NAMES = ['여호와', '이스라엘', '그리스도', '아브람', '사래', '게바', '베드로']

const EXCLUDE = new Set([
  '우리',
  '말라',
  '하라',
  '말고',
  '이와',
  '바다',
  '이루',
  '바라',
  '길로',
  '노하',
  '이리',
  '사모',
  '감람',
  '에봇',
  '고아',
  '수가',
  '수풀',
  '사함',
  '수하',
  '사사',
  '동방',
  '후사',
  '두라',
  '노가',
  '소고',
  '사일',
  '무시',
  '평지',
  '하물',
  '세겔',
  '성소',
  '그룹',
])

const LINKED_ONLY = new Set(['누가', '아이', '실로', '인도'])

const PARTICLES = [
  '으로부터',
  '에서부터',
  '에게서',
  '에게로',
  '께서는',
  '께서도',
  '이시니이다',
  '이시니라',
  '이시로다',
  '이시며',
  '이시니',
  '이시라',
  '이시되',
  '이시고',
  '이시요',
  '이신지라',
  '이신지',
  '이신',
  '신줄',
  '니라',
  '으로도',
  '에서도',
  '에게도',
  '으로는',
  '에서는',
  '에게는',
  '이라도',
  '이라도',
  '부터는',
  '까지도',
  '께서',
  '께로',
  '에서',
  '에게',
  '으로',
  '부터',
  '까지',
  '보다',
  '처럼',
  '같이',
  '마다',
  '조차',
  '밖에',
  '이나',
  '이란',
  '이라',
  '이며',
  '이고',
  '이요',
  '이니',
  '이여',
  '더러',
  '한테',
  '에는',
  '에도',
  '에',
  '로는',
  '과도',
  '와도',
  '은',
  '는',
  '니',
  '이',
  '가',
  '을',
  '를',
  '의',
  '와',
  '과',
  '도',
  '만',
  '로',
  '께',
  '아',
  '야',
  '여',
  '나',
  '란',
  '라',
  '며',
  '고',
  '요',
].sort((a, b) => b.length - a.length)

const BREAK = /[\s.,;:!?·ㆍ'"“”‘’()[\]{}<>~/\\|-]/

function verseKey(bookId, chapter, verse) {
  return `${bookId}:${chapter}:${verse}`
}

function parseRef(ref) {
  const [osis, chapter, verse] = String(ref).split('.')
  const bookId = OSIS_TO_BOOK[osis]
  if (!bookId || !chapter || !verse) return null
  return verseKey(bookId, Number(chapter), Number(verse))
}

function addName(lexicon, name, refs) {
  const cleaned = String(name || '').trim()
  if (!cleaned) return
  const forms = new Set([cleaned, cleaned.replaceAll(' ', '')])
  for (const alias of ALIASES[cleaned] || []) {
    forms.add(alias)
    forms.add(alias.replaceAll(' ', ''))
  }
  if (cleaned.endsWith(' 산')) forms.add(cleaned.replace(' 산', '산'))

  for (const form of forms) {
    if (!form || EXCLUDE.has(form)) continue
    const entry = lexicon.get(form) || { name: form, refs: new Set() }
    for (const ref of refs) entry.refs.add(ref)
    lexicon.set(form, entry)
  }
}

function isBreak(char) {
  return !char || BREAK.test(char)
}

function particleLength(text, index) {
  const rest = text.slice(index)
  for (const particle of PARTICLES) {
    if (!rest.startsWith(particle)) continue
    if (particle.length === 1 && !isBreak(text[index + 1])) continue
    return particle.length
  }
  return 0
}

function canMatch(text, start, name) {
  if (!text.startsWith(name, start)) return false
  if (!isBreak(text[start - 1])) return false
  const end = start + name.length
  if (name === '바로') return isPharaoh(text, end)
  if (isBreak(text[end])) return true
  return particleLength(text, end) > 0
}

function isPharaoh(text, end) {
  if (particleLength(text, end) > 0) return true
  const rest = text.slice(end)
  return /^ (앞|궁|호브라|느고)/.test(rest)
}

function indexNames(names) {
  const byStart = new Map()
  for (const name of names) {
    const key = name[0]
    const list = byStart.get(key) || []
    list.push(name)
    byStart.set(key, list)
  }
  for (const list of byStart.values()) {
    list.sort((a, b) => b.length - a.length || a.localeCompare(b, 'ko'))
  }
  return byStart
}

function findSpans(text, namesByStart) {
  const taken = Array(text.length).fill(false)
  const spans = []

  for (let start = 0; start < text.length; start += 1) {
    if (taken[start]) continue
    const ordered = namesByStart.get(text[start]) || []
    for (const name of ordered) {
      if (!canMatch(text, start, name)) continue
      const end = start + name.length
      for (let i = start; i < end; i += 1) taken[i] = true
      spans.push([start, end])
      start = end - 1
      break
    }
  }

  return spans
}

const bible = JSON.parse(await readFile(biblePath, 'utf8'))
const people = JSON.parse(await readFile(peoplePath, 'utf8'))
const places = JSON.parse(await readFile(placesPath, 'utf8'))

const lexicon = new Map()
const refsByVerse = new Map()

function remember(name, rawRefs) {
  const refs = (rawRefs || []).map(parseRef).filter(Boolean)
  addName(lexicon, name, refs)
  for (const ref of refs) {
      const list = refsByVerse.get(ref) || new Set()
      if (!EXCLUDE.has(name)) list.add(name)
      for (const alias of ALIASES[name] || []) {
        if (!EXCLUDE.has(alias)) list.add(alias)
      }
      if (name.endsWith(' 산')) list.add(name.replace(' 산', '산'))
      refsByVerse.set(ref, list)
  }
}

for (const person of people.people) remember(person.k, person.rf)
for (const place of places.places) remember(place.k, place.r)
for (const name of EXTRA_NAMES) addName(lexicon, name, [])

const longNames = indexNames(
  [...lexicon.keys()].filter((name) => name.length >= 2 && !LINKED_ONLY.has(name)),
)
const shortNames = indexNames([...lexicon.keys()].filter((name) => name.length < 2))
const linkedOnlyNames = indexNames([...LINKED_ONLY].filter((name) => lexicon.has(name)))
const annotations = {}
let spanCount = 0
let markedVerses = 0

for (const book of bible.books) {
  annotations[book.id] = {}
  for (const chapter of book.chapters) {
    annotations[book.id][chapter.chapter] = {}
    for (const verse of chapter.verses) {
      const key = verseKey(book.id, chapter.chapter, verse.verse)
      const linked = refsByVerse.get(key) || new Set()
      const namesByStart = new Map(longNames)
      for (const source of [shortNames, linkedOnlyNames]) {
        for (const [startChar, list] of source) {
          const allowed = list.filter((name) => linked.has(name))
          if (!allowed.length) continue
          namesByStart.set(startChar, [...(namesByStart.get(startChar) || []), ...allowed])
        }
      }
      const spans = findSpans(verse.text, namesByStart)
      if (!spans.length) continue
      annotations[book.id][chapter.chapter][verse.verse] = spans
      spanCount += spans.length
      markedVerses += 1
    }
  }
}

await mkdir(path.dirname(outPath), { recursive: true })
await writeFile(
  outPath,
  JSON.stringify({
    source: {
      people: 'https://bible-inmul.vercel.app/data.json',
      places: 'https://bible-jido.vercel.app/data.json',
      license: 'CC BY-SA 4.0',
    },
    markedVerses,
    spanCount,
    books: annotations,
  }),
)

console.log(`Wrote ${outPath} (${markedVerses} verses, ${spanCount} names)`)
