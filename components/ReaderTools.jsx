'use client'

import { useEffect } from 'react'
import { applyFontSize, loadFontSize, saveLastRead } from '@/lib/storage'

export default function ReaderTools({ bookId, chapter, onPrev, onNext }) {
  useEffect(() => {
    applyFontSize(loadFontSize())
    saveLastRead({ bookId, chapter })
    window.scrollTo(0, 0)
  }, [bookId, chapter])

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'ArrowLeft' && onPrev) onPrev()
      if (event.key === 'ArrowRight' && onNext) onNext()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onNext, onPrev])

  return (
    <div className="chapter-controls">
      <button type="button" onClick={onPrev} disabled={!onPrev}>
        이전
      </button>
      <button type="button" onClick={onNext} disabled={!onNext}>
        다음
      </button>
    </div>
  )
}
