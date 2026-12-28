import { Suspense } from 'react'
import Link from 'next/link'
import BookSearch from '@/components/BookSearch'
import { getBible, getBibleMeta } from '@/lib/bible'

export default async function SearchPage() {
  const bible = getBibleMeta(await getBible())

  return (
    <main className="page">
      <header className="topbar">
        <Link className="text-link" href="/">
          책 목록
        </Link>
        <h1>책 검색</h1>
        <span className="muted">{bible.name}</span>
      </header>

      <Suspense fallback={<p className="muted">검색 준비 중</p>}>
        <BookSearch books={bible.books} />
      </Suspense>
    </main>
  )
}
