'use client'

import { useRef, useState } from 'react'

function chapterFromX(clientX, rect, chapterCount) {
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  return Math.min(chapterCount, Math.max(1, Math.round(ratio * (chapterCount - 1)) + 1))
}

function indexLabels(chapterCount) {
  if (chapterCount <= 30) {
    return Array.from({ length: chapterCount }, (_, index) => index + 1)
  }

  const step = chapterCount > 80 ? 10 : 5
  const labels = [1]
  for (let chapter = step; chapter < chapterCount; chapter += step) labels.push(chapter)
  if (labels[labels.length - 1] !== chapterCount) labels.push(chapterCount)
  return labels
}

export default function ChapterScrubber({ chapter, chapterCount, onJump }) {
  const trackRef = useRef(null)
  const draggingRef = useRef(false)
  const draftRef = useRef(chapter)
  const [dragging, setDragging] = useState(false)
  const [draft, setDraft] = useState(chapter)
  const labels = indexLabels(chapterCount)

  function previewFromEvent(event) {
    const rect = trackRef.current.getBoundingClientRect()
    const nextChapter = chapterFromX(event.clientX, rect, chapterCount)
    draftRef.current = nextChapter
    setDraft(nextChapter)
    return nextChapter
  }

  function stopDragging() {
    draggingRef.current = false
    setDragging(false)
  }

  function onPointerDown(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // Some environments dispatch pointer events without an active pointer.
    }
    draggingRef.current = true
    setDragging(true)
    previewFromEvent(event)
  }

  function onPointerMove(event) {
    if (!draggingRef.current) return
    previewFromEvent(event)
  }

  function onPointerUp(event) {
    if (!draggingRef.current) return
    const nextChapter = previewFromEvent(event)
    stopDragging()
    if (nextChapter !== chapter) onJump(nextChapter)
  }

  return (
    <div className="chapter-scrubber">
      <div
        ref={trackRef}
        className={`chapter-index${dragging ? ' is-dragging' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label="장 이동"
        aria-valuemin={1}
        aria-valuemax={chapterCount}
        aria-valuenow={dragging ? draft : chapter}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          stopDragging()
          draftRef.current = chapter
          setDraft(chapter)
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault()
            onJump(Math.max(1, chapter - 1))
          }
          if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault()
            onJump(Math.min(chapterCount, chapter + 1))
          }
        }}
      >
        {labels.map((label) => (
          <span
            key={label}
            className={label === (dragging ? draft : chapter) ? 'is-active' : ''}
            style={{ left: `${((label - 1) / Math.max(chapterCount - 1, 1)) * 100}%` }}
          >
            {label}
          </span>
        ))}
        <i
          className="chapter-index-thumb"
          style={{ left: `${(((dragging ? draft : chapter) - 1) / Math.max(chapterCount - 1, 1)) * 100}%` }}
        />
      </div>
      {dragging ? <div className="chapter-index-overlay">{draft}장</div> : null}
    </div>
  )
}
