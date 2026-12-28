import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="page">
      <p>해당 본문을 찾을 수 없습니다.</p>
      <Link className="text-link" href="/">
        책 목록으로
      </Link>
    </main>
  )
}
