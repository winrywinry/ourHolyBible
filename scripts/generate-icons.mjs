import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const sourcePath = path.join(root, 'data/icon-source.webp')
const outDir = path.join(root, 'public/icons')
const black = { r: 0, g: 0, b: 0, alpha: 1 }

await mkdir(outDir, { recursive: true })

const artwork = sharp(sourcePath)
  .ensureAlpha()
  .flatten({ background: black })

const png512 = await artwork.clone().resize(512, 512).png().toBuffer()
await writeFile(path.join(outDir, 'icon-512.png'), png512)
await writeFile(path.join(outDir, 'icon-192.png'), await sharp(png512).resize(192, 192).png().toBuffer())
await writeFile(path.join(outDir, 'icon-180.png'), await sharp(png512).resize(180, 180).png().toBuffer())
await writeFile(
  path.join(outDir, 'icon.svg'),
  `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <image href="/icons/icon-512.png" width="512" height="512"/>
</svg>
`,
)

console.log('Wrote icons from uploaded artwork')
