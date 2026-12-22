import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

// Minimal 5x7 uppercase/digit/symbol bitmap font for synthetic SHC OCR testing
const FONT = {
  '0': ['01110','10001','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00110','01000','10000','11111'],
  '3': ['11110','00001','00001','01110','00001','00001','11110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['01110','10000','11110','10001','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','00001','01110'],
  '.': ['00000','00000','00000','00000','00000','01100','01100'],
  ':': ['00000','01100','01100','00000','01100','01100','00000'],
  '/': ['00001','00010','00010','00100','01000','01000','10000'],
  ' ': ['00000','00000','00000','00000','00000','00000','00000'],
  'A': ['01110','10001','10001','11111','10001','10001','10001'],
  'C': ['01111','10000','10000','10000','10000','10000','01111'],
  'D': ['11110','10001','10001','10001','10001','10001','11110'],
  'E': ['11111','10000','10000','11110','10000','10000','11111'],
  'H': ['10001','10001','10001','11111','10001','10001','10001'],
  'I': ['01110','00100','00100','00100','00100','00100','01110'],
  'K': ['10001','10010','10100','11000','10100','10010','10001'],
  'L': ['10000','10000','10000','10000','10000','10000','11111'],
  'M': ['10001','11011','10101','10001','10001','10001','10001'],
  'N': ['10001','11001','10101','10011','10001','10001','10001'],
  'O': ['01110','10001','10001','10001','10001','10001','01110'],
  'P': ['11110','10001','10001','11110','10000','10000','10000'],
  'R': ['11110','10001','10001','11110','10100','10010','10001'],
  'S': ['01111','10000','10000','01110','00001','00001','11110'],
  'T': ['11111','00100','00100','00100','00100','00100','00100'],
}

function crc32(buf) {
  let c = -1
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i]
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
  }
  return (c ^ -1) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length, 0)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function renderLinesToPng(lines, outPath) {
  const width = 640
  const height = 360
  const scale = 3
  const pixels = Buffer.alloc(width * height, 255) // white background

  lines.forEach((line, li) => {
    const upper = line.toUpperCase()
    const y0 = 30 + li * 48
    let x0 = 30
    for (const ch of upper) {
      const glyph = FONT[ch] || FONT[' ']
      for (let gy = 0; gy < 7; gy++) {
        for (let gx = 0; gx < 5; gx++) {
          if (glyph[gy][gx] === '1') {
            for (let sy = 0; sy < scale; sy++) {
              for (let sx = 0; sx < scale; sx++) {
                const px = x0 + gx * scale + sx
                const py = y0 + gy * scale + sy
                if (px < width && py < height) pixels[py * width + px] = 10
              }
            }
          }
        }
      }
      x0 += 6 * scale
    }
  })

  const raw = Buffer.alloc((width + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width + 1)] = 0 // filter 0
    pixels.copy(raw, y * (width + 1) + 1, y * width, (y + 1) * width)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 0 // grayscale
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw)),
    chunk('IEND', Buffer.alloc(0)),
  ])
  fs.writeFileSync(outPath, png)
}

const outDir = path.resolve('docs/samples/shc')
fs.mkdirSync(outDir, { recursive: true })
const samples = [
  { file: 'shc_sample_1.png', expected: { soilPH: 7.8, soilEC: 4.5, nitrogen: 210, phosphorus: 18, potassium: 195 } },
  { file: 'shc_sample_2.png', expected: { soilPH: 8.6, soilEC: 6.2, nitrogen: 175, phosphorus: 14, potassium: 220 } },
  { file: 'shc_sample_3.png', expected: { soilPH: 7.2, soilEC: 1.6, nitrogen: 260, phosphorus: 24, potassium: 245 } },
  { file: 'shc_sample_4.png', expected: { soilPH: 8.1, soilEC: 5.4, nitrogen: 190, phosphorus: 16, potassium: 205 } },
  { file: 'shc_sample_5.png', expected: { soilPH: 7.5, soilEC: 3.1, nitrogen: 235, phosphorus: 21, potassium: 230 } },
]
for (const s of samples) {
  const e = s.expected
  renderLinesToPng([
    'SOIL HEALTH CARD SAMPLE',
    `PH: ${e.soilPH}`,
    `EC: ${e.soilEC} DS/M`,
    `N: ${e.nitrogen}`,
    `P: ${e.phosphorus}`,
    `K: ${e.potassium}`,
  ], path.join(outDir, s.file))
}
fs.writeFileSync(path.join(outDir, 'ground_truth.json'), JSON.stringify(samples, null, 2))
console.log(`Generated ${samples.length} synthetic SHC PNGs in ${outDir}`)
