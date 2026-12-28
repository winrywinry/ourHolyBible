import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const biblePath = path.join(root, 'public/bible/krv.json')
const outPath = path.join(root, 'public/bible/krv-jesus.json')
const review = process.argv.includes('--review')

const GOSPELS = [
  [40, 'kjv-matthew.json'],
  [41, 'kjv-mark.json'],
  [42, 'kjv-luke.json'],
  [43, 'kjv-john.json'],
]

const EXTRA_BOOKS = [
  [44, 'kjv-acts.json'],
  [46, 'kjv-1-corinthians.json'],
  [47, 'kjv-2-corinthians.json'],
  [66, 'kjv-revelation.json'],
]

const START_CUES = [
  '대답하여 가라사대',
  '대답하여 이르시되',
  '말씀하여 가라사대',
  '가르쳐 가라사대',
  '일러 가라사대',
  '물어 가라사대',
  '보내시며 가라사대',
  '외쳐 가라사대',
  '크게 소리질러 가라사대',
  '소리질러 가라사대',
  '가라사대',
  '이르시되',
  '이르시기를',
  '대답하시되',
  '말씀하시되',
  '물으시되',
  '물으신즉',
  '물으신대',
  '명하시되',
  '분부하시되',
  '경계하시되',
  '외치시되',
  '소리지르시되',
  '꾸짖으시되',
  '말씀하신바',
].sort((a, b) => b.length - a.length)

const QUOTE_INTROS = [
  '대답하여 가로되',
  '대답하여 말하되',
  '가로되',
  '대답하되',
  '말하되',
].sort((a, b) => b.length - a.length)

const OTHER_START = [
  '대답하여 가로되',
  '저희가 말하되',
  '저희가 가로되',
  '베드로가 가로되',
  '가로되',
  '대답하되',
  '말하되',
  '여짜오되',
  '묻되',
  '고하되',
].sort((a, b) => b.length - a.length)

const CLOSER_RE =
  /(하시고|하시니라|하시니|하신대|하시거늘|하시매|하시더라|하셨음이라|하시며|하신즉|하셨으나|하셨더니|하시도다|하셨느니라|부르시니)/

const EXTRA_START_CUES = [...START_CUES, '주의 말씀에'].sort((a, b) => b.length - a.length)

const EXTRA_CLOSER_RE =
  /(하시고|하시니라|하시니|하신대|하시거늘|하시매|하시더라|하셨음이라|하시며|하신즉|하셨으나|하셨더니|하시도다|하셨느니라|하신지라|하신것이|하심을|하시기로|하더이다|하더라|하셨으니|부르시니)/

const SPEECH_BEFORE_CUE = [
  /예수께서\s+(.+?)\s+물으신즉/,
  /다시\s+(.+?)\s+물으신대/,
  /예수께서\s+(.+?)\s+하시거늘/,
  /(.+?)\s+하시거늘/,
  /(.+?)\s+하시니/,
  /(.+?)\s+하시고/,
  /(.+?)\s+하시매/,
  /(.+?)\s+부르시니/,
]

const EXCLUDE_VERSE = new Set([
  '40:1:22',
  '40:1:23',
  '40:3:17',
  '43:1:33',
])

const OVERRIDES = {
  '40:8:32': ['가라'],
  '40:13:51': ['이 모든 것을 깨달았느냐'],
  '40:14:29': ['오라'],
  '40:20:32': [],
  '40:25:34': ['내 아버지께 복 받을 자들이여 나아와 창세로부터 너희를 위하여 예비된 나라를 상속하라'],
  '40:25:41': ['저주를 받은 자들아 나를 떠나 마귀와 그 사자들을 위하여 예비된 영영한 불에 들어가라'],
  '41:9:31': ['인자가 사람들의 손에 넘기워 죽임을 당하고 죽은지 삼 일만에 살아나리라'],
  '42:5:27': ['나를 좇으라'],
  '42:7:13': ['울지 말라'],
  '42:8:30': ['네 이름이 무엇이냐'],
  '42:9:55': [],
  '42:9:56': [],
  '42:18:41': ['네게 무엇을 하여 주기를 원하느냐'],
  '42:20:23': [],
  '43:2:8': ['이제는 떠서 연회장에게 갖다 주라'],
  '43:4:7': ['물을 좀 달라'],
  '43:4:53': ['네 아들이 살았다'],
  '43:11:43': ['나사로야 나오라'],
  '43:16:18': ['조금 있으면'],
  '43:18:7': ['누구를 찾느냐'],
  '43:18:9': ['아버지께서 내게 주신 자 중에서 하나도 잃지 아니하였삽나이다'],
  '43:20:16': ['마리아야'],
  '44:1:4': ['예루살렘을 떠나지 말고 내게 들은바 아버지의 약속하신 것을 기다리라'],
  '44:1:5': ['요한은 물로 세례를 베풀었으나 너희는 몇 날이 못되어 성령으로 세례를 받으리라'],
  '44:9:6': ['네가 일어나 성으로 들어가라 행할 것을 네게 이를 자가 있느니라'],
  '44:11:16': ['요한은 물로 세례 주었으나 너희는 성령으로 세례 받으리라'],
  '44:20:35': ['주는 것이 받는 것보다 복이 있다'],
  '44:22:7': ['사울아 사울아 네가 왜 나를 핍박하느냐'],
  '44:22:10': ['일어나 다메섹으로 들어가라 정한바 너의 모든 행할 것을 거기서 누가 이르리라'],
  '44:26:14': ['사울아 사울아 네가 어찌하여 나를 핍박하느냐 가시채를 뒤발질하기가 네게 고생이니라'],
  '44:26:18': ['그 눈을 뜨게 하여 어두움에서 빛으로, 사단의 권세에서 하나님께로 돌아가게 하고 죄 사함과 나를 믿어 거룩케 된 무리 가운데서 기업을 얻게 하리라'],
  '46:11:24': ['이것은 너희를 위하는 내 몸이니 이것을 행하여 나를 기념하라'],
  '46:11:25': ['이 잔은 내 피로 세운 새 언약이니 이것을 행하여 마실 때마다 나를 기념하라'],
  '47:12:9': ['내 은혜가 네게 족하도다 이는 내 능력이 약한데서 온전하여짐이라'],
  '66:1:8': [],
  '66:1:11': ['너 보는 것을 책에 써서 에베소, 서머나, 버가모, 두아디라, 사데, 빌라델비아, 라오디게아 일곱 교회에 보내라'],
  '66:3:1': ['내가 네 행위를 아노니 네가 살았다 하는 이름은 가졌으나 죽은 자로다'],
  '66:22:7': ['보라 내가 속히 오리니 이 책의 예언의 말씀을 지키는 자가 복이 있으리라'],
  '66:22:16': ['나 예수는 교회들을 위하여 내 사자를 보내어 이것들을 너희에게 증거하게 하였노라 나는 다윗의 뿌리요 자손이니 곧 광명한 새벽별이라'],
  '66:22:20': ['내가 진실로 속히 오리라'],
}

function resolveOverride(text, override) {
  if (!override.length) return []
  if (Array.isArray(override[0])) return override
  return override.map((phrase) => {
    const start = text.indexOf(phrase)
    if (start < 0) throw new Error(`Override phrase not found: ${phrase} in ${text}`)
    return [start, start + phrase.length]
  })
}

function spansFromKjv(text) {
  const out = []
  const spans = []
  let start = null
  for (const ch of text) {
    if (ch === '[' || ch === ']') continue
    if (ch === '{') {
      start = out.length
      continue
    }
    if (ch === '}') {
      spans.push([start, out.length])
      start = null
      continue
    }
    out.push(ch)
  }
  return { plain: out.join(''), spans }
}

function findCues(text, cues, from = 0) {
  const hits = []
  for (const cue of cues) {
    let index = from
    while (index < text.length) {
      const found = text.indexOf(cue, index)
      if (found < 0) break
      hits.push([found, found + cue.length, cue])
      index = found + 1
    }
  }
  hits.sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const kept = []
  for (const hit of hits) {
    const prev = kept[kept.length - 1]
    if (prev && hit[0] < prev[1]) {
      if (hit[1] - hit[0] > prev[1] - prev[0]) kept[kept.length - 1] = hit
      continue
    }
    kept.push(hit)
  }
  return kept
}

function skipSpace(text, index) {
  let cursor = index
  while (cursor < text.length && text[cursor] === ' ') cursor += 1
  return cursor
}

function trimEnd(text, start, end, { keepInnerQuotes = false, closerRe = CLOSER_RE } = {}) {
  let cursor = Math.min(end, text.length)
  const chunk = text.slice(start, cursor)
  if (!keepInnerQuotes) {
    const others = findCues(chunk, OTHER_START)
    if (others.length) cursor = start + others[0][0]
  }

  const tail = text.slice(start, cursor)
  const closer = tail.match(new RegExp(`\\s${closerRe.source}`))
  if (closer && closer.index > 0) {
    cursor = start + closer.index
  }

  const afterSpeech = text.slice(start, cursor).search(/\s하고(?=\s+(?:이 말씀|운명))/)
  if (afterSpeech > 0) {
    cursor = start + afterSpeech
  }

  while (cursor > start && /[\s,]/.test(text[cursor - 1])) cursor -= 1
  return cursor
}

function isCueOnly(text, cues = START_CUES, closerRe = CLOSER_RE) {
  if (!text) return true
  if (text === '(없음)') return false
  const hits = findCues(text, cues)
  if (!hits.length) return false
  const after = text
    .slice(hits[hits.length - 1][1])
    .replace(new RegExp(closerRe, 'g'), '')
    .trim()
  return after.length === 0
}

function looksLikeNarrationLead(text) {
  return /^(예수께서|주께서|제자들|빌라도|사마리아|제 구시에)/.test(text)
}

function cueStartsSpeech(text, cue, starts0, full) {
  if (cue[0] === 0 || cue[0] <= 18) return true
  const before = text.slice(0, cue[0])
  if (/(예수|주께서|임금이|가라사대|이르시되|대답하여|가로되|말하되)/.test(before)) return true
  if (!starts0 && !full) return true
  return looksLikeNarrationLead(text)
}

function speechBeforeCue(text) {
  for (const pattern of SPEECH_BEFORE_CUE) {
    const match = text.match(pattern)
    if (!match) continue
    const spoken = match[1].trim()
    if (!spoken || spoken.length > 40) continue
    if (START_CUES.some((cue) => spoken.includes(cue))) continue
    if (/^(예수|주께서|이는|저희가)/.test(spoken)) continue
    const start = text.indexOf(spoken)
    if (start >= 0) return [start, start + spoken.length]
  }
  return null
}

function firstQuoteIntro(text) {
  const hits = findCues(text, QUOTE_INTROS)
  if (!hits.length) return null
  if (hits[0][0] > 12) return null
  return hits[0]
}

function mapVerse(text, kjvSpans, kjvPlain, context, options = {}) {
  if (!text || text === '(없음)') return []

  const startCues = options.startCues || START_CUES
  const closerRe = options.closerRe || CLOSER_RE
  const full = kjvSpans.length === 1 && kjvSpans[0][0] === 0 && kjvSpans[0][1] === kjvPlain.length
  const starts0 = kjvSpans.length > 0 && kjvSpans[0][0] === 0
  const jesusCues = findCues(text, startCues)
  const otherCues = findCues(text, OTHER_START)

  if (isCueOnly(text, startCues, closerRe)) return []

  if (kjvSpans.length > 1) {
    const spans = []
    const events = [
      ...jesusCues.map(([start, end]) => [start, 'J', end]),
      ...otherCues.map(([start, end]) => [start, 'O', end]),
    ].sort((a, b) => a[0] - b[0])

    let speaking = starts0
    let pos = 0
    if (!events.length && (starts0 || full || context.prevCueOnly)) {
      const end = trimEnd(text, 0, text.length, { keepInnerQuotes: full, closerRe })
      return end > 0 ? [[0, end]] : []
    }

    for (const [at, kind, after] of events) {
      if (speaking) {
        const end = trimEnd(text, pos, at, { closerRe })
        if (end > pos) spans.push([pos, end])
        speaking = false
      }
      if (kind === 'J') {
        speaking = true
        pos = skipSpace(text, after)
      }
    }
    if (speaking) {
      const end = trimEnd(text, pos, text.length, { keepInnerQuotes: full, closerRe })
      if (end > pos) spans.push([pos, end])
    }
    return spans
  }

  let start = 0
  if (jesusCues.length) {
    const othersBefore = otherCues.filter((cue) => cue[0] < jesusCues[jesusCues.length - 1][0])
    const cue = othersBefore.length
      ? jesusCues.find((item) => item[0] >= othersBefore[0][0]) || jesusCues[jesusCues.length - 1]
      : jesusCues[0]
    if (cueStartsSpeech(text, cue, starts0, full)) {
      start = skipSpace(text, cue[1])
    }
  } else if (!starts0 && !full && !context.prevCueOnly && !context.prevKjvRed) {
    const before = speechBeforeCue(text)
    if (before) return [before]
    return []
  } else if (starts0 || full || context.prevCueOnly || context.prevKjvRed) {
    const intro = firstQuoteIntro(text)
    if (intro && !full) start = skipSpace(text, intro[1])
    else if (looksLikeNarrationLead(text) && !jesusCues.length) {
      const before = speechBeforeCue(text)
      if (before) return [before]
      return []
    }
  }

  const end = trimEnd(text, start, text.length, { keepInnerQuotes: full, closerRe })
  return end > start ? [[start, end]] : []
}

function shouldIncludeWithoutKjv(text, context) {
  if (EXCLUDE_VERSE.has(context.key)) return false
  if (/하늘로서 소리|선지자로 하신 말씀|세례를 주라 하신|선지자로 말씀하신바/.test(text)) return false
  if (isCueOnly(text)) return false
  const jesusCues = findCues(text, START_CUES)
  if (jesusCues.length) {
    return context.prevKjvRed || context.nextKjvRed || /예수께서|주께서/.test(text)
  }
  return Boolean(context.prevCueOnly && (context.nextKjvRed || context.prevJesusCue))
}

const bible = JSON.parse(await readFile(biblePath, 'utf8'))
const annotations = {}
let markedVerses = 0
let spanCount = 0
const reviewRows = []

for (const [bookId, fileName] of [...GOSPELS, ...EXTRA_BOOKS]) {
  const extra = EXTRA_BOOKS.some(([id]) => id === bookId)
  const mapOptions = extra ? { startCues: EXTRA_START_CUES, closerRe: EXTRA_CLOSER_RE } : {}
  const kjv = JSON.parse(await readFile(path.join(root, 'data/source', fileName), 'utf8'))
  const book = bible.books.find((item) => item.id === bookId)
  annotations[bookId] = {}

  const chapterVerses = new Map()
  for (const chapter of book.chapters) {
    for (const verse of chapter.verses) {
      const raw = kjv.chapters[String(chapter.chapter)]?.[String(verse.verse)] || ''
      chapterVerses.set(`${chapter.chapter}:${verse.verse}`, {
        text: verse.text,
        raw,
        ...spansFromKjv(raw),
      })
    }
  }

  let prevCueOnly = false
  let prevJesusCue = false
  for (const chapter of book.chapters) {
    annotations[bookId][chapter.chapter] = {}
    for (const verse of chapter.verses) {
      const key = `${bookId}:${chapter.chapter}:${verse.verse}`
      const current = chapterVerses.get(`${chapter.chapter}:${verse.verse}`)
      const next = chapterVerses.get(`${chapter.chapter}:${verse.verse + 1}`)
      const prev = chapterVerses.get(`${chapter.chapter}:${verse.verse - 1}`)
      const context = {
        key,
        prevCueOnly,
        prevJesusCue,
        prevKjvRed: Boolean(prev?.spans.length),
        nextKjvRed: Boolean(next?.spans.length),
      }

      let spans = []
      if (Object.hasOwn(OVERRIDES, key)) {
        spans = resolveOverride(verse.text, OVERRIDES[key])
      } else if (current.spans.length) {
        spans = mapVerse(verse.text, current.spans, current.plain, context, mapOptions)
      } else if (!extra && shouldIncludeWithoutKjv(verse.text, context)) {
        spans = mapVerse(verse.text, [[1, 2]], 'xyz', { ...context, prevCueOnly: true }, mapOptions)
      }

      spans = spans.filter(([start, end]) => start >= 0 && end <= verse.text.length && end > start)
      if (spans.length) {
        annotations[bookId][chapter.chapter][verse.verse] = spans
        markedVerses += 1
        spanCount += spans.length
      }
      prevCueOnly =
        isCueOnly(verse.text, extra ? EXTRA_START_CUES : START_CUES, extra ? EXTRA_CLOSER_RE : CLOSER_RE) &&
        !/선지자|하늘로서 소리/.test(verse.text) &&
        (current.spans.length > 0 || /예수께서|주께서/.test(verse.text) || context.nextKjvRed)
      prevJesusCue = prevCueOnly

      if (review) {
        reviewRows.push({
          ref: `${book.name} ${chapter.chapter}:${verse.verse}`,
          text: verse.text,
          spans,
          marked: spans.map(([start, end]) => verse.text.slice(start, end)),
          kjvRed: current.spans.length > 0,
        })
      }
    }
    prevCueOnly = false
    prevJesusCue = false
  }
}

await mkdir(path.dirname(outPath), { recursive: true })
await writeFile(
  outPath,
  JSON.stringify({
    source: {
      kjv: 'https://github.com/nolanbaxter/kjv-bible',
      license: 'CC0',
      scope: '마태복음, 마가복음, 누가복음, 요한복음, 사도행전, 고린도전서, 고린도후서, 요한계시록',
    },
    markedVerses,
    spanCount,
    books: annotations,
  }),
)

console.log(`Wrote ${outPath} (${markedVerses} verses, ${spanCount} spans)`)

if (review) {
  const problems = reviewRows.filter((row) => {
    if (row.ref === '요한계시록 1:8') return false
    if (row.kjvRed && !row.spans.length && row.text !== '(없음)' && !isCueOnly(row.text) && !isCueOnly(row.text, EXTRA_START_CUES, EXTRA_CLOSER_RE)) return true
    return row.marked.some(
      (text) =>
        /가라사대|이르시되|대답하시되/.test(text) ||
        /^(예수께서|주께서)/.test(text),
    )
  })
  console.log(`review problems: ${problems.length}`)
  for (const row of problems.slice(0, 80)) {
    console.log(row.ref)
    console.log(' ', row.text)
    console.log(' ', row.marked.join(' | ') || '(none)')
  }

  const extraRows = reviewRows.filter((row) => /^(사도행전|고린도전서|고린도후서|요한계시록)/.test(row.ref) && (row.kjvRed || row.spans.length))
  console.log(`extra marked: ${extraRows.filter((row) => row.spans.length).length}`)
  for (const row of extraRows) {
    console.log(row.ref)
    console.log(' ', row.marked.join(' | ') || '(none)')
  }
}
