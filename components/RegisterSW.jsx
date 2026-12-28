'use client'

import { useEffect } from 'react'
import { withBasePath } from '@/lib/paths'

export default function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production') return
    if (!('serviceWorker' in navigator)) return
    const swUrl = withBasePath('/sw.js')
    const scope = withBasePath('/')
    navigator.serviceWorker.register(swUrl, { scope }).catch(() => {})
  }, [])

  return null
}
