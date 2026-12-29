'use client'

import { HIGHLIGHT_COLORS } from '@/lib/highlights'

export default function HighlightBar({ canDelete, onPick, onDelete, onCancel }) {
  return (
    <div className="highlight-bar" role="toolbar" aria-label="하이라이트 색">
      <div className="highlight-colors">
        {HIGHLIGHT_COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            className="highlight-swatch"
            style={{ background: color.value }}
            aria-label={`${color.label} 하이라이트`}
            onClick={() => onPick(color.id)}
          />
        ))}
      </div>
      <div className="highlight-actions">
        <button type="button" onClick={onDelete} disabled={!canDelete}>
          지우기
        </button>
        <button type="button" onClick={onCancel}>
          취소
        </button>
      </div>
    </div>
  )
}
