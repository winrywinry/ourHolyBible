'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import ChapterScrubber from '@/components/ChapterScrubber'
import FontSizeGesture from '@/components/FontSizeGesture'
import ReaderTools from '@/components/ReaderTools'
import { withBasePath } from '@/lib/paths'
import { saveLastRead } from '@/lib/storage'

let biblePromise = null
let namesPromise = null
let jesusPromise = null

function loadBible() {
  if (!biblePromise) {
    biblePromise = fetch(withBasePath('/bible/ko/krv.json')).then((response) => response.json())
  }
  return biblePromise
}

function loadNames() {
  if (!namesPromise) {
    namesPromise = fetch(withBasePath('/bible/ko/krv-names.json')).then((response) => response.json())
  }
  return namesPromise
}

function loadJesus() {
  if (!jesusPromise) {
    jesusPromise = fetch(withBasePath('/bible/ko/krv-jesus.json')).then((response) => response.json())
  }
  return jesusPromise
}

function chapterMarks(marks, bookId, chapter) {
  return marks?.books?.[bookId]?.[chapter] || marks?.books?.[String(bookId)]?.[String(chapter)] || {}
}

function withNameMarks(verses, marks) {
  return verses.map((verse) => ({
    ...verse,
    names: marks[verse.verse] || marks[String(verse.verse)] || [],
  }))
}

function withJesusMarks(verses, marks) {
  return verses.map((verse) => ({
    ...verse,
    jesus: marks[verse.verse] || marks[String(verse.verse)] || [],
  }))
}

function spanContains(spans, start, end) {
  return spans?.some(([spanStart, spanEnd]) => start >= spanStart && end <= spanEnd)
}

function MarkedText({ text, names, jesus }) {
  if (!names?.length && !jesus?.length) return text

  const cuts = new Set([0, text.length])
  names?.forEach(([start, end]) => {
    cuts.add(start)
    cuts.add(end)
  })
  jesus?.forEach(([start, end]) => {
    cuts.add(start)
    cuts.add(end)
  })

  const points = [...cuts].sort((a, b) => a - b)
  return points.slice(0, -1).map((start, index) => {
    const end = points[index + 1]
    const slice = text.slice(start, end)
    const className = [
      spanContains(jesus, start, end) ? 'jesus-speech' : '',
      spanContains(names, start, end) ? 'proper-noun' : '',
    ]
      .filter(Boolean)
      .join(' ')
    if (!className) return slice
    return (
      <span key={`${start}-${index}`} className={className}>
        {slice}
      </span>
    )
  })
}

function textFromFragment(fragment) {
  fragment.querySelectorAll('sup').forEach((node) => node.remove())
  const holder = document.createElement('div')
  holder.appendChild(fragment)
  return holder.textContent.replace(/\s+/g, ' ').trim()
}

function selectedTextWithoutVerseNumbers(selection) {
  const range = selection.getRangeAt(0)
  const verses = [...document.querySelectorAll('.chapter-body .verse')]
  const parts = []

  verses.forEach((verse) => {
    if (!range.intersectsNode(verse)) return
    const contentStart = verse.querySelector('sup')?.nextSibling
    if (!contentStart) return

    const verseRange = document.createRange()
    verseRange.setStartBefore(contentStart)
    verseRange.setEnd(verse, verse.childNodes.length)

    const piece = range.cloneRange()
    if (piece.compareBoundaryPoints(Range.START_TO_START, verseRange) < 0) {
      piece.setStart(verseRange.startContainer, verseRange.startOffset)
    }
    if (piece.compareBoundaryPoints(Range.END_TO_END, verseRange) > 0) {
      piece.setEnd(verseRange.endContainer, verseRange.endOffset)
    }
    if (piece.collapsed) return

    const text = textFromFragment(piece.cloneContents())
    if (text) parts.push(text)
  })

  if (parts.length) return parts.join('\n')

  return textFromFragment(range.cloneContents())
}

function adjacentChapter(book, chapter, direction, neighbor) {
  const nextChapter = chapter + direction
  if (nextChapter >= 1 && nextChapter <= book.chapterCount) {
    return { bookId: book.id, chapter: nextChapter, sameBook: true }
  }
  if (!neighbor) return null
  return {
    bookId: neighbor.id,
    chapter: direction > 0 ? 1 : neighbor.chapterCount,
    sameBook: false,
  }
}

export default function ReaderView({
  book,
  initialChapter,
  initialVerses,
  attribution,
  prevBook,
  nextBook,
}) {
  const [chapter, setChapter] = useState(initialChapter)
  const [verses, setVerses] = useState(initialVerses)
  const jumpIdRef = useRef(0)

  useEffect(() => {
    loadBible().catch(() => {})
    loadNames().catch(() => {})
    loadJesus().catch(() => {})
  }, [])

  useEffect(() => {
    function handleCopy(event) {
      const selection = window.getSelection()
      const body = document.querySelector('.chapter-body')
      if (!selection || selection.isCollapsed || !body || !event.clipboardData) return
      if (!body.contains(selection.anchorNode) && !body.contains(selection.focusNode)) return

      const text = selectedTextWithoutVerseNumbers(selection)
      if (!text) return
      event.preventDefault()
      event.clipboardData.setData('text/plain', text)
    }

    document.addEventListener('copy', handleCopy)
    return () => document.removeEventListener('copy', handleCopy)
  }, [])

  useEffect(() => {
    setChapter(initialChapter)
    setVerses(initialVerses)
  }, [initialChapter, initialVerses])

  const prev = useMemo(
    () => adjacentChapter(book, chapter, -1, prevBook),
    [book, chapter, prevBook],
  )
  const next = useMemo(
    () => adjacentChapter(book, chapter, 1, nextBook),
    [book, chapter, nextBook],
  )

  async function jumpTo(nextChapter) {
    const jumpId = ++jumpIdRef.current
    const [bible, marks, jesusMarks] = await Promise.all([loadBible(), loadNames(), loadJesus()])
    if (jumpId !== jumpIdRef.current) return
    const currentBook = bible.books.find((item) => item.id === book.id)
    const chapterData = currentBook?.chapters.find((item) => item.chapter === nextChapter)
    if (!chapterData) return

    setChapter(nextChapter)
    setVerses(
      withJesusMarks(
        withNameMarks(chapterData.verses, chapterMarks(marks, book.id, nextChapter)),
        chapterMarks(jesusMarks, book.id, nextChapter),
      ),
    )
    window.history.replaceState(null, '', withBasePath(`/read/${book.id}/${nextChapter}/`))
    saveLastRead({ bookId: book.id, chapter: nextChapter })
    window.scrollTo(0, 0)
  }

  function goAdjacent(target) {
    if (!target) return
    if (target.sameBook) {
      jumpTo(target.chapter)
      return
    }
    window.location.href = withBasePath(`/read/${target.bookId}/${target.chapter}/`)
  }

  return (
    <main className="reader-page">
      <FontSizeGesture />
      <header className="reader-bar">
        <Link
          className="reader-book-link"
          href="/"
          aria-label={`${book.name}, 책 목록`}
        >
          <svg className="reader-book-list-icon" viewBox="0 0 24 24" aria-hidden="true">
            <rect x="4" y="4" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          <span>{book.name}</span>
        </Link>
        <strong>{chapter}장</strong>
        <ReaderTools
          bookId={book.id}
          chapter={chapter}
          onPrev={prev ? () => goAdjacent(prev) : null}
          onNext={next ? () => goAdjacent(next) : null}
        />
      </header>

      <article className="chapter-body">
        {verses.map((verse) => (
          <p key={verse.verse} className="verse">
            <sup className="verse-number">{verse.verse}</sup>
            <MarkedText text={verse.text} names={verse.names} jesus={verse.jesus} />
          </p>
        ))}
        {next ? (
          <button
            type="button"
            className="chapter-end-next"
            onClick={() => goAdjacent(next)}
          >
            다음 장 읽기
          </button>
        ) : null}
        <p className="attribution">{attribution}</p>
      </article>

      <div className="reader-bottom">
        <ChapterScrubber
          chapter={chapter}
          chapterCount={book.chapterCount}
          onJump={jumpTo}
        />
      </div>
    </main>
  )
}
