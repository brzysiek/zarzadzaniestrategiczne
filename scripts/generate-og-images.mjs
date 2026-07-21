import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const OUT_DIR = path.resolve('public/og');

function wrapLines(text, maxCharsPerLine) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxCharsPerLine && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function escapeXml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildSvg({ eyebrow, title, byline }) {
  const width = 1200;
  const height = 630;
  const lines = wrapLines(title, 21);
  const titleFontSize = 64;
  const lineHeight = 74;
  const titleStartY = height / 2 - ((lines.length - 1) * lineHeight) / 2;

  const tspans = lines
    .map((line, i) => `<tspan x="80" y="${titleStartY + i * lineHeight}">${escapeXml(line)}</tspan>`)
    .join('');

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1c2b3f" />
      <stop offset="100%" stop-color="#29486f" />
    </linearGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#bg)" />
  <rect x="80" y="72" width="56" height="6" fill="#e0a458" />
  <text x="80" y="120" font-family="Arial, Helvetica, sans-serif" font-size="22" font-weight="700"
        letter-spacing="2" fill="#e0a458">${escapeXml(eyebrow.toUpperCase())}</text>
  <text font-family="Arial, Helvetica, sans-serif" font-size="${titleFontSize}" font-weight="700" fill="#ffffff">${tspans}</text>
  <text x="80" y="${height - 64}" font-family="Arial, Helvetica, sans-serif" font-size="22" fill="#c9d3de">${escapeXml(byline)}</text>
</svg>`;
}

const images = [
  {
    file: 'czym-jest-zarzadzanie-strategiczne.png',
    eyebrow: 'Zarządzanie Strategiczne',
    title: 'Czym jest zarządzanie strategiczne?',
    byline: 'Łukasz Brzyski — Brzyski & Partners Management Consulting',
  },
  {
    file: 'what-is-strategic-management.png',
    eyebrow: 'Strategic Management',
    title: 'What Is Strategic Management?',
    byline: 'Łukasz Brzyski — Brzyski & Partners Management Consulting',
  },
];

await mkdir(OUT_DIR, { recursive: true });

for (const image of images) {
  const svg = buildSvg(image);
  const outPath = path.join(OUT_DIR, image.file);
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  console.log(`Generated ${outPath}`);
}
