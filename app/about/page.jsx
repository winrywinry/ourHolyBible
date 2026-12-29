import Link from 'next/link'
import HighlightBackup from '@/components/HighlightBackup'
import { getBible, getBibleMeta } from '@/lib/bible'

export default async function AboutPage() {
  const bible = getBibleMeta(await getBible())

  return (
    <main className="page about-page">
      <header className="topbar">
        <Link className="text-link" href="/">
          책 목록
        </Link>
        <h1>정보</h1>
        <span />
      </header>

      <section className="about-card">
        <h2>{bible.fullName}</h2>
        <p>{bible.attribution}</p>
        <p>이 앱은 설치한 뒤 인터넷 없이 성경을 읽을 수 있도록 본문을 함께 담고 있습니다.</p>
        <p>
          본문 {bible.bookCount}권, {bible.verseCount.toLocaleString('ko-KR')}절
        </p>
        <p>
          사람 이름과 지명 표시는 bible-inmul, bible-jido 자료를 바탕으로 하며, 두 자료는 CC BY-SA 4.0입니다.
        </p>
        <p>
          예수님 말씀은 붉은색으로 표시합니다. 사복음서와 사도행전, 고린도전서, 고린도후서, 요한계시록의 말씀 범위를 공개된 KJV red-letter 자료를 개역한글 본문에 맞춰 두었습니다.
        </p>
        <p>개발자: suyeon</p>
        <p>
          이메일:{' '}
          <a className="text-link" href="mailto:rai007@naver.com">
            rai007@naver.com
          </a>
        </p>
        <p>
          사이트:{' '}
          <a className="text-link" href="http://suyeon.site">
            suyeon.site
          </a>
        </p>
        <p>Tool: Grok 4.7</p>
      </section>

      <HighlightBackup />
    </main>
  )
}
