'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { searchBooks } from '@/lib/search'

export default function BookSearch({ books }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const query = searchParams.get('q') || ''
  const results = useMemo(() => searchBooks(books, query), [books, query])

  function onSubmit(event) {
    event.preventDefault()
    const nextQuery = String(new FormData(event.currentTarget).get('q') || '').trim()
    router.push(nextQuery ? `/search?q=${encodeURIComponent(nextQuery)}` : '/search')
  }

  return (
    <>
      <form className="search-form" onSubmit={onSubmit}>
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          placeholder="책명으로 검색"
          aria-label="책명으로 검색"
        />
        <button type="submit">검색</button>
      </form>

      {query ? (
        <p className="muted search-summary">
          {results.length ? `${query} 검색 결과 ${results.length}권` : `${query}에 맞는 책이 없습니다.`}
        </p>
      ) : (
        <p className="muted search-summary">책명이나 약어로 검색한 뒤 1장으로 들어갑니다.</p>
      )}

      <div className="search-results">
        {results.map((book) => (
          <Link key={book.id} className="book-card" href={`/read/${book.id}/1`}>
            <strong>{book.name}</strong>
            <span>{book.short}</span>
          </Link>
        ))}
      </div>
    </>
  )
}
