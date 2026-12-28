'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { loadLastRead } from '@/lib/storage'

export default function ContinueReading({ books }) {
  const [lastRead, setLastRead] = useState(null)

  useEffect(() => {
    setLastRead(loadLastRead())
  }, [])

  if (!lastRead) return null
  const book = books.find((item) => item.id === lastRead.bookId)
  if (!book) return null

  return (
    <Link className="continue-card" href={`/read/${book.id}/${lastRead.chapter}`}>
      <span>이어서 읽기</span>
      <strong>
        {book.name} {lastRead.chapter}장
      </strong>
    </Link>
  )
}
