import { readFile } from 'node:fs/promises'
import path from 'node:path'

let cachedBible = null
let cachedNameMarks = null
let cachedJesusMarks = null

export async function getBible() {
  if (cachedBible) return cachedBible
  const filePath = path.join(process.cwd(), 'public/bible/ko/krv.json')
  cachedBible = JSON.parse(await readFile(filePath, 'utf8'))
  return cachedBible
}

export async function getNameMarks() {
  if (cachedNameMarks) return cachedNameMarks
  const filePath = path.join(process.cwd(), 'public/bible/ko/krv-names.json')
  cachedNameMarks = JSON.parse(await readFile(filePath, 'utf8'))
  return cachedNameMarks
}

export async function getJesusMarks() {
  if (cachedJesusMarks) return cachedJesusMarks
  const filePath = path.join(process.cwd(), 'public/bible/ko/krv-jesus.json')
  cachedJesusMarks = JSON.parse(await readFile(filePath, 'utf8'))
  return cachedJesusMarks
}

export function getChapterNameMarks(marks, bookId, chapter) {
  return marks?.books?.[bookId]?.[chapter] || marks?.books?.[String(bookId)]?.[String(chapter)] || {}
}

export function getChapterJesusMarks(marks, bookId, chapter) {
  return marks?.books?.[bookId]?.[chapter] || marks?.books?.[String(bookId)]?.[String(chapter)] || {}
}

export function withNameMarks(verses, chapterMarks) {
  return verses.map((verse) => ({
    ...verse,
    names: chapterMarks[verse.verse] || chapterMarks[String(verse.verse)] || [],
  }))
}

export function withJesusMarks(verses, chapterMarks) {
  return verses.map((verse) => ({
    ...verse,
    jesus: chapterMarks[verse.verse] || chapterMarks[String(verse.verse)] || [],
  }))
}

export function getBook(bible, bookId) {
  return bible.books.find((book) => book.id === Number(bookId)) || null
}

export function getChapter(book, chapterNumber) {
  if (!book) return null
  return book.chapters.find((chapter) => chapter.chapter === Number(chapterNumber)) || null
}

export function getAdjacentChapter(bible, bookId, chapterNumber, direction) {
  const bookIndex = bible.books.findIndex((book) => book.id === Number(bookId))
  if (bookIndex < 0) return null

  const book = bible.books[bookIndex]
  const nextChapter = Number(chapterNumber) + direction

  if (nextChapter >= 1 && nextChapter <= book.chapterCount) {
    return { bookId: book.id, chapter: nextChapter }
  }

  const neighbor = bible.books[bookIndex + direction]
  if (!neighbor) return null

  return {
    bookId: neighbor.id,
    chapter: direction > 0 ? 1 : neighbor.chapterCount,
  }
}

export function getBibleMeta(bible) {
  return {
    id: bible.id,
    name: bible.name,
    fullName: bible.fullName,
    year: bible.year,
    publisher: bible.publisher,
    attribution: bible.attribution,
    bookCount: bible.bookCount,
    verseCount: bible.verseCount,
    books: bible.books.map((book) => ({
      id: book.id,
      code: book.code,
      name: book.name,
      short: book.short,
      testament: book.testament,
      chapterCount: book.chapterCount,
    })),
  }
}
