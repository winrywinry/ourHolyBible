'use client'

import { useLayoutEffect, useRef, useState } from 'react'

const MIN_LABEL_GAP = 20

function chapterFromX(clientX, rect, chapterCount) {
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width))
  return Math.min(chapterCount, Math.max(1, Math.round(ratio * (chapterCount - 1)) + 1))
}

function indexLabels(chapterCount, trackWidth) {
  if (chapterCount <= 1) return [1]

  const all = Array.from({ length: chapterCount }, (_, index) => index + 1)
  if (trackWidth <= 0) return all

  const maxLabels = Math.max(2, Math.floor(trackWidth / MIN_LABEL_GAP) + 1)
  if (chapterCount <= maxLabels) return all

  for (let step = 2; step < chapterCount; step += 1) {
    const labels = [1]
    for (let chapter = 1 + step; chapter < chapterCount; chapter += step) labels.push(chapter)
    if (labels[labels.length - 1] !== chapterCount) {
      if (chapterCount - labels[labels.length - 1] < step && labels.length > 1) labels.pop()
      labels.push(chapterCount)
    }
    if (labels.length <= maxLabels) return labels
  }

  return [1, chapterCount]
}

export default function ChapterScrubber({ chapter, chapterCount, onJump }) {
  const trackRef = useRef(null)
  const draggingRef = useRef(false)
  const draftRef = useRef(chapter)
  const [dragging, setDragging] = useState(false)
  const [draft, setDraft] = useState(chapter)
  const [trackWidth, setTrackWidth] = useState(0)
  const labels = indexLabels(chapterCount, trackWidth)

  useLayoutEffect(() => {
    const track = trackRef.current
    if (!track) return undefined

    function updateWidth() {
      setTrackWidth(track.getBoundingClientRect().width)
    }

    updateWidth()
    const observer = new ResizeObserver(updateWidth)
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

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
