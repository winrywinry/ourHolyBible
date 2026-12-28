import { notFound } from 'next/navigation'
import ReaderView from '@/components/ReaderView'
import {
  getBible,
  getBook,
  getChapter,
  getChapterJesusMarks,
  getChapterNameMarks,
  getJesusMarks,
  getNameMarks,
  withJesusMarks,
  withNameMarks,
} from '@/lib/bible'

export async function generateStaticParams() {
  const bible = await getBible()
  return bible.books.flatMap((book) =>
    book.chapters.map((chapter) => ({
      bookId: String(book.id),
      chapter: String(chapter.chapter),
    })),
  )
}

export default async function ReaderPage({ params }) {
  const { bookId, chapter } = await params
  const bible = await getBible()
  const marks = await getNameMarks()
  const jesusMarks = await getJesusMarks()
  const book = getBook(bible, bookId)
  const chapterData = getChapter(book, chapter)

  if (!book || !chapterData) notFound()

  const chapterMarks = getChapterNameMarks(marks, book.id, chapterData.chapter)
  const chapterJesusMarks = getChapterJesusMarks(jesusMarks, book.id, chapterData.chapter)

  const bookIndex = bible.books.findIndex((item) => item.id === book.id)
  const prevBook = bible.books[bookIndex - 1]
  const nextBook = bible.books[bookIndex + 1]

  return (
    <ReaderView
      book={{
        id: book.id,
        name: book.name,
        chapterCount: book.chapterCount,
      }}
      initialChapter={chapterData.chapter}
      initialVerses={withJesusMarks(withNameMarks(chapterData.verses, chapterMarks), chapterJesusMarks)}
      attribution={bible.attribution}
      prevBook={prevBook ? { id: prevBook.id, chapterCount: prevBook.chapterCount } : null}
      nextBook={nextBook ? { id: nextBook.id, chapterCount: nextBook.chapterCount } : null}
    />
  )
}
