'use client'

import { useEffect } from 'react'

function isControlTarget(target) {
  return Boolean(target?.closest?.('.chapter-index, .reader-bottom, a, button, input, textarea, select'))
}

export default function PreventPullRefresh() {
  useEffect(() => {
    let startY = 0

    function onTouchStart(event) {
      if (event.touches.length !== 1) return
      startY = event.touches[0].clientY
    }

    function onTouchMove(event) {
      if (event.touches.length !== 1) return
      if (isControlTarget(event.target)) return
      if (window.scrollY <= 0 && event.touches[0].clientY > startY) {
        event.preventDefault()
      }
    }

    document.addEventListener('touchstart', onTouchStart, { passive: true })
    document.addEventListener('touchmove', onTouchMove, { passive: false })

    return () => {
      document.removeEventListener('touchstart', onTouchStart)
      document.removeEventListener('touchmove', onTouchMove)
    }
  }, [])

  return null
}
