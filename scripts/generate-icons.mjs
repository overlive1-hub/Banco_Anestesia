// Genera los iconos PWA (192, 512, maskable, apple-touch-icon, favicon)
// a partir de un SVG simple. Corre una vez con: npm run icons

import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outDir = join(__dirname, '..', 'public', 'icons')
mkdirSync(outDir, { recursive: true })

// Fondo navy + círculo celeste + una onda tipo "pulso/ventilación".
// El círculo queda bien dentro de la zona segura para iconos "maskable".
const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="#0f172a" />
  <circle cx="256" cy="256" r="160" fill="#38bdf8" />
  <path d="M136 266 L196 266 L216 210 L256 320 L296 230 L316 266 L376 266"
        fill="none" stroke="#0f172a" stroke-width="14"
        stroke-linecap="round" stroke-linejoin="round" />
</svg>
`

const targets = [
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'icon-maskable-512.png', size: 512 },
  { file: 'apple-touch-icon.png', size: 180 },
  { file: 'favicon.png', size: 48 }
]

for (const { file, size } of targets) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(outDir, file))
  console.log('Generado', file)
}
