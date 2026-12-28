export function searchBooks(books, query) {
  const q = String(query || '').trim()
  if (!q) return books

  return books.filter((book) => book.name.includes(q) || book.short === q || book.name.startsWith(q))
}

