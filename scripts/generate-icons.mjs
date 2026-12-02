/**
 * Generates the PWA icon set (180/192/512 px) with zero dependencies.
 *
 * The PNG encoder is hand-rolled on top of node:zlib — IHDR + raw RGBA
 * scanlines + IEND. The artwork is a simple indigo "app tile": rounded-ish
 * gradient square with an offset lighter disc, matching the site theme.
 *
 * Run:  node scripts/generate-icons.mjs
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");

/* ---- minimal PNG encoder ---- */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let crc = 0xffffffff;
  for (const byte of buf) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([length, body, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  // 10..12 compression/filter/interlace = 0
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---- artwork ---- */
function drawIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const radius = size * 0.5;
  const discR = size * 0.26;
  const discX = size * 0.62;
  const discY = size * 0.38;

  const base = [79, 70, 229]; // indigo-600
  const light = [129, 140, 248]; // indigo-400

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const i = (y * size + x) * 4;
      const dx = x - size / 2 + 0.5;
      const dy = y - size / 2 + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // rounded-square alpha mask
      const margin = size * 0.08;
      const corner = size * 0.22;
      let alpha = 255;
      if (dist > radius) {
        alpha = 0;
      } else if (x < margin && y < margin) {
        const cdx = x - (margin + corner * 0.2);
        const cdy = y - (margin + corner * 0.2);
        alpha = Math.sqrt(cdx * cdx + cdy * cdy) > corner ? 0 : 255;
      }

      const t = Math.min(1, Math.max(0, (dx + dy + radius) / (2 * radius)));
      let r = base[0] + (light[0] - base[0]) * t;
      let g = base[1] + (light[1] - base[1]) * t;
      let b = base[2] + (light[2] - base[2]) * t;

      const ddx = x - discX;
      const ddy = y - discY;
      if (Math.sqrt(ddx * ddx + ddy * ddy) < discR) {
        r = 255; g = 255; b = 255;
      }

      rgba[i] = r;
      rgba[i + 1] = g;
      rgba[i + 2] = b;
      rgba[i + 3] = alpha;
    }
  }
  return encodePng(size, size, rgba);
}

mkdirSync(outDir, { recursive: true });
for (const size of [180, 192, 512]) {
  const file = join(outDir, `icon-${size}.png`);
  writeFileSync(file, drawIcon(size));
  console.log(`wrote ${file}`);
}
