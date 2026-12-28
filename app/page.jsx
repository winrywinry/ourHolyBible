import Link from 'next/link'
import ContinueReading from '@/components/ContinueReading'
import { getBible, getBibleMeta } from '@/lib/bible'

function BookGroup({ title, books }) {
  return (
    <section className="book-group">
      <h2>{title}</h2>
      <div className="book-grid">
        {books.map((book) => (
          <Link
            key={book.id}
            className="book-card"
            href={`/read/${book.id}/1`}
            aria-label={book.name}
            title={book.name}
          >
            {book.short}
          </Link>
        ))}
      </div>
    </section>
  )
}

export default async function HomePage() {
  const bible = getBibleMeta(await getBible())
  const oldBooks = bible.books.filter((book) => book.testament === 'old')
  const newBooks = bible.books.filter((book) => book.testament === 'new')

  return (
    <main className="page book-select">
      <header className="book-select-head">
        <h1>{bible.fullName}</h1>
        <Link className="text-link" href="/about">
          정보
        </Link>
      </header>
      <ContinueReading books={bible.books} />

      <BookGroup title="구약" books={oldBooks} />
      <BookGroup title="신약" books={newBooks} />
    </main>
  )
}
