import { notFound, redirect } from 'next/navigation'
import { getBible, getBook } from '@/lib/bible'

export async function generateStaticParams() {
  const bible = await getBible()
  return bible.books.map((book) => ({ bookId: String(book.id) }))
}

export default async function BookRedirectPage({ params }) {
  const { bookId } = await params
  const bible = await getBible()
  const book = getBook(bible, bookId)

  if (!book) notFound()
  redirect(`/read/${book.id}/1`)
}
