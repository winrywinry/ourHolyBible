import { Nanum_Myeongjo } from 'next/font/google'
import PreventPullRefresh from '@/components/PreventPullRefresh'
import RegisterSW from '@/components/RegisterSW'
import './globals.css'

const myeongjo = Nanum_Myeongjo({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-myeongjo',
  display: 'swap',
  adjustFontFallback: false,
})

export const metadata = {
  title: '우리성경',
  description: '오프라인에서 읽는 개역한글 성경',
  applicationName: '우리성경',
  appleWebApp: {
    capable: true,
    title: '우리성경',
    statusBarStyle: 'default',
  },
  icons: {
    icon: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/icons/icon-192.png`,
    apple: `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/icons/icon-180.png`,
  },
}

export const viewport = {
  themeColor: '#0d1a33',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko" className={myeongjo.variable}>
      <body>
        <RegisterSW />
        <PreventPullRefresh />
        <div className="app-shell">{children}</div>
      </body>
    </html>
  )
}
