const basePath = process.env.NEXT_PUBLIC_BASE_PATH || ''

export const dynamic = 'force-static'

export default function manifest() {
  return {
    name: 'ourHolyBible',
    short_name: '성경',
    description: '오프라인에서 읽는 개역한글 성경',
    lang: 'ko',
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#f4efe6',
    theme_color: '#0d1a33',
    icons: [
      {
        src: `${basePath}/icons/icon-192.png`,
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: `${basePath}/icons/icon-512.png`,
        sizes: '512x512',
        type: 'image/png',
      },
      {
        src: `${basePath}/icons/icon-512.png`,
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
  }
}
