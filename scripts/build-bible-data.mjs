import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = path.join(root, 'data/source/ko_krv.json')
const outDir = path.join(root, 'public/bible')
const outPath = path.join(outDir, 'krv.json')

const BOOKS = [
  [1, 'GEN', '창세기', '창', 'old'],
  [2, 'EXO', '출애굽기', '출', 'old'],
  [3, 'LEV', '레위기', '레', 'old'],
  [4, 'NUM', '민수기', '민', 'old'],
  [5, 'DEU', '신명기', '신', 'old'],
  [6, 'JOS', '여호수아', '수', 'old'],
  [7, 'JDG', '사사기', '삿', 'old'],
  [8, 'RUT', '룻기', '룻', 'old'],
  [9, '1SA', '사무엘상', '삼상', 'old'],
  [10, '2SA', '사무엘하', '삼하', 'old'],
  [11, '1KI', '열왕기상', '왕상', 'old'],
  [12, '2KI', '열왕기하', '왕하', 'old'],
  [13, '1CH', '역대상', '대상', 'old'],
  [14, '2CH', '역대하', '대하', 'old'],
  [15, 'EZR', '에스라', '스', 'old'],
  [16, 'NEH', '느헤미야', '느', 'old'],
  [17, 'EST', '에스더', '에', 'old'],
  [18, 'JOB', '욥기', '욥', 'old'],
  [19, 'PSA', '시편', '시', 'old'],
  [20, 'PRO', '잠언', '잠', 'old'],
  [21, 'ECC', '전도서', '전', 'old'],
  [22, 'SNG', '아가', '아', 'old'],
  [23, 'ISA', '이사야', '사', 'old'],
  [24, 'JER', '예레미야', '렘', 'old'],
  [25, 'LAM', '예레미야애가', '애', 'old'],
  [26, 'EZK', '에스겔', '겔', 'old'],
  [27, 'DAN', '다니엘', '단', 'old'],
  [28, 'HOS', '호세아', '호', 'old'],
  [29, 'JOL', '요엘', '욜', 'old'],
  [30, 'AMO', '아모스', '암', 'old'],
  [31, 'OBA', '오바댜', '옵', 'old'],
  [32, 'JON', '요나', '욘', 'old'],
  [33, 'MIC', '미가', '미', 'old'],
  [34, 'NAM', '나훔', '나', 'old'],
  [35, 'HAB', '하박국', '합', 'old'],
  [36, 'ZEP', '스바냐', '습', 'old'],
  [37, 'HAG', '학개', '학', 'old'],
  [38, 'ZEC', '스가랴', '슥', 'old'],
  [39, 'MAL', '말라기', '말', 'old'],
  [40, 'MAT', '마태복음', '마', 'new'],
  [41, 'MRK', '마가복음', '막', 'new'],
  [42, 'LUK', '누가복음', '눅', 'new'],
  [43, 'JHN', '요한복음', '요', 'new'],
  [44, 'ACT', '사도행전', '행', 'new'],
  [45, 'ROM', '로마서', '롬', 'new'],
  [46, '1CO', '고린도전서', '고전', 'new'],
  [47, '2CO', '고린도후서', '고후', 'new'],
  [48, 'GAL', '갈라디아서', '갈', 'new'],
  [49, 'EPH', '에베소서', '엡', 'new'],
  [50, 'PHP', '빌립보서', '빌', 'new'],
  [51, 'COL', '골로새서', '골', 'new'],
  [52, '1TH', '데살로니가전서', '살전', 'new'],
  [53, '2TH', '데살로니가후서', '살후', 'new'],
  [54, '1TI', '디모데전서', '딤전', 'new'],
  [55, '2TI', '디모데후서', '딤후', 'new'],
  [56, 'TIT', '디도서', '딛', 'new'],
  [57, 'PHM', '빌레몬서', '몬', 'new'],
  [58, 'HEB', '히브리서', '히', 'new'],
  [59, 'JAS', '야고보서', '약', 'new'],
  [60, '1PE', '베드로전서', '벧전', 'new'],
  [61, '2PE', '베드로후서', '벧후', 'new'],
  [62, '1JN', '요한1서', '요일', 'new'],
  [63, '2JN', '요한2서', '요이', 'new'],
  [64, '3JN', '요한3서', '요삼', 'new'],
  [65, 'JUD', '유다서', '유', 'new'],
  [66, 'REV', '요한계시록', '계', 'new'],
]

const source = JSON.parse(await readFile(sourcePath, 'utf8'))
if (source.length !== 66) {
  throw new Error(`Expected 66 books, got ${source.length}`)
}

let verseCount = 0
const books = BOOKS.map((meta, index) => {
  const [id, code, name, short, testament] = meta
  const raw = source[index]
  const chapters = raw.chapters.map((verses, chapterIndex) => ({
    chapter: chapterIndex + 1,
    verses: verses.map((text, verseIndex) => {
      verseCount += 1
      return { verse: verseIndex + 1, text: String(text).trim() }
    }),
  }))

  return {
    id,
    code,
    name,
    short,
    sourceName: raw.name,
    testament,
    chapterCount: chapters.length,
    chapters,
  }
})

const bible = {
  id: 'krv',
  name: '개역한글',
  fullName: '성경전서 개역한글판',
  year: 1961,
  publisher: '대한성서공회',
  attribution: '성경전서 개역한글판 © 대한성서공회 1961',
  source: {
    dataset: 'thiagobodruk/bible json/ko_krv.json',
    url: 'https://github.com/thiagobodruk/bible/blob/master/json/ko_krv.json',
    comparedWith: 'https://bible.bskorea.or.kr (개역한글판)',
  },
  bookCount: books.length,
  verseCount,
  books,
}

await mkdir(outDir, { recursive: true })
await writeFile(outPath, JSON.stringify(bible))
console.log(`Wrote ${outPath} (${books.length} books, ${verseCount} verses)`)
