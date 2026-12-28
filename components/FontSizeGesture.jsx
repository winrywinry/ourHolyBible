'use client'

import { useEffect, useRef, useState } from 'react'
import {
  applyFontSize,
  fontLevelForSize,
  fontSizeForLevel,
  loadFontSize,
  saveFontSize,
} from '@/lib/storage'

function touchDistance(touches) {
  const dx = touches[0].clientX - touches[1].clientX
  const dy = touches[0].clientY - touches[1].clientY
  return Math.hypot(dx, dy)
}

function isResizeModifier(event, modifierHeld) {
  return Boolean(event.metaKey || event.ctrlKey || modifierHeld)
}

function isInteractiveTarget(target) {
  return Boolean(target?.closest?.('a, button, .chapter-index, input, textarea, select'))
}

export default function FontSizeGesture() {
  const [hint, setHint] = useState(null)
  const sizeRef = useRef(20)
  const hintTimerRef = useRef(0)

  useEffect(() => {
    const size = applyFontSize(loadFontSize())
    sizeRef.current = size
  }, [])

  useEffect(() => {
    const root = document.querySelector('.reader-page')
    if (!root) return undefined

    let pinchStartDistance = 0
    let pinchStartSize = sizeRef.current
    let gestureStartSize = sizeRef.current
    let dragStartY = 0
    let dragStartSize = sizeRef.current
    let dragging = false
    let modifierHeld = false
    let usingPointer = false

    function showHint(size) {
      setHint(fontLevelForSize(size))
      window.clearTimeout(hintTimerRef.current)
      hintTimerRef.current = window.setTimeout(() => setHint(null), 700)
    }

    function setSize(nextSize) {
      const size = applyFontSize(nextSize)
      sizeRef.current = size
      saveFontSize(size)
      showHint(size)
      return size
    }

    function setLevel(nextLevel) {
      return setSize(fontSizeForLevel(nextLevel))
    }

    function setResizeReady(ready) {
      root.classList.toggle('is-resize-ready', ready)
      document.body.classList.toggle('is-reader-resize-ready', ready)
    }

    function stopDrag() {
      if (!dragging) return
      dragging = false
      usingPointer = false
      root.classList.remove('is-resizing')
      document.body.classList.remove('is-reader-resizing')
      if (!modifierHeld) setResizeReady(false)
    }

    function startDrag(event) {
      event.preventDefault()
      dragging = true
      dragStartY = event.clientY
      dragStartSize = sizeRef.current
      root.classList.add('is-resizing')
      document.body.classList.add('is-reader-resizing')
      setResizeReady(true)
    }

    function onTouchStart(event) {
      if (event.touches.length !== 2) return
      pinchStartDistance = touchDistance(event.touches)
      pinchStartSize = sizeRef.current
    }

    function onTouchMove(event) {
      if (event.touches.length !== 2 || pinchStartDistance <= 0) return
      event.preventDefault()
      const scale = touchDistance(event.touches) / pinchStartDistance
      setLevel(fontLevelForSize(pinchStartSize) + (scale - 1) * 9)
    }

    function onTouchEnd(event) {
      if (event.touches.length < 2) pinchStartDistance = 0
    }

    function onGestureStart(event) {
      event.preventDefault()
      gestureStartSize = sizeRef.current
    }

    function onGestureChange(event) {
      event.preventDefault()
      if (typeof event.scale === 'number' && event.scale > 0) {
        setLevel(fontLevelForSize(gestureStartSize) + (event.scale - 1) * 9)
      }
    }

    function onPointerDown(event) {
      if (event.pointerType === 'touch') return
      if (!isResizeModifier(event, modifierHeld) || event.button !== 0) return
      if (isInteractiveTarget(event.target)) return
      usingPointer = true
      startDrag(event)
    }

    function onMouseDown(event) {
      if (usingPointer || dragging) return
      if (!isResizeModifier(event, modifierHeld) || event.button !== 0) return
      if (isInteractiveTarget(event.target)) return
      startDrag(event)
    }

    function onPointerMove(event) {
      if (!dragging) return
      event.preventDefault()
      setLevel(fontLevelForSize(dragStartSize) + (dragStartY - event.clientY) / 18)
    }

    function onMouseMove(event) {
      if (!dragging || usingPointer) return
      event.preventDefault()
      setLevel(fontLevelForSize(dragStartSize) + (dragStartY - event.clientY) / 18)
    }

    function onWheel(event) {
      if (!(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      const delta = event.deltaY === 0 ? 0 : -event.deltaY / 80
      if (delta === 0) return
      setLevel(fontLevelForSize(sizeRef.current) + delta)
    }

    function onDragStart(event) {
      if (dragging || modifierHeld) event.preventDefault()
    }

    function onSelectStart(event) {
      if (dragging) event.preventDefault()
    }

    function onKeyDown(event) {
      if (event.key === 'Meta' || event.key === 'Control') {
        modifierHeld = true
        setResizeReady(true)
      }
    }

    function onKeyUp(event) {
      if (event.key === 'Meta' || event.key === 'Control') {
        modifierHeld = false
        if (!dragging) setResizeReady(false)
      }
    }

    function onWindowBlur() {
      modifierHeld = false
      stopDrag()
      setResizeReady(false)
    }

    root.addEventListener('touchstart', onTouchStart, { passive: true })
    root.addEventListener('touchmove', onTouchMove, { passive: false })
    root.addEventListener('touchend', onTouchEnd)
    root.addEventListener('touchcancel', onTouchEnd)
    root.addEventListener('gesturestart', onGestureStart)
    root.addEventListener('gesturechange', onGestureChange)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
    window.addEventListener('mousedown', onMouseDown)
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', stopDrag)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('dragstart', onDragStart)
    window.addEventListener('selectstart', onSelectStart)
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onWindowBlur)

    return () => {
      window.clearTimeout(hintTimerRef.current)
      stopDrag()
      setResizeReady(false)
      root.removeEventListener('touchstart', onTouchStart)
      root.removeEventListener('touchmove', onTouchMove)
      root.removeEventListener('touchend', onTouchEnd)
      root.removeEventListener('touchcancel', onTouchEnd)
      root.removeEventListener('gesturestart', onGestureStart)
      root.removeEventListener('gesturechange', onGestureChange)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
      window.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('mouseup', stopDrag)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('dragstart', onDragStart)
      window.removeEventListener('selectstart', onSelectStart)
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onWindowBlur)
    }
  }, [])

  if (!hint) return null
  return <div className="font-size-overlay">크기 {hint}</div>
}
