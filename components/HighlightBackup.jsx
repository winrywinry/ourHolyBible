'use client'

import { useEffect, useRef, useState } from 'react'
import {
  downloadHighlightBackup,
  exportHighlightBackup,
  importHighlightBackup,
  loadHighlights,
} from '@/lib/highlights'

export default function HighlightBackup() {
  const inputRef = useRef(null)
  const [count, setCount] = useState(0)
  const [message, setMessage] = useState('')

  async function refreshCount() {
    const highlights = await loadHighlights()
    setCount(highlights.length)
  }

  useEffect(() => {
    refreshCount().catch(() => setCount(0))
  }, [])

  async function onExport() {
    try {
      const backup = await exportHighlightBackup()
      downloadHighlightBackup(backup)
      setMessage('하이라이트 파일을 저장했습니다.')
    } catch {
      setMessage('하이라이트를 내보내지 못했습니다.')
    }
  }

  async function onImportFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    try {
      const text = await file.text()
      const imported = await importHighlightBackup(text)
      await refreshCount()
      setMessage(`하이라이트 ${imported}개를 가져왔습니다.`)
    } catch (error) {
      setMessage(error?.message || '하이라이트 파일을 읽지 못했습니다.')
    }
  }

  return (
    <section className="about-card highlight-backup">
      <h2>하이라이트 백업</h2>
      <p>하이라이트는 이 기기 안에만 저장됩니다. 로그인 없이 쓰려면 파일로 내보내고 가져오면 됩니다.</p>
      <p>저장된 하이라이트 {count}개</p>
      <div className="highlight-backup-actions">
        <button type="button" onClick={onExport}>
          내보내기
        </button>
        <button type="button" onClick={() => inputRef.current?.click()}>
          가져오기
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={onImportFile}
        />
      </div>
      {message ? <p>{message}</p> : null}
    </section>
  )
}
