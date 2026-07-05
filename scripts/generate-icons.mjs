// Generates all PWA/favicon icons + the social share image from the
// Santa Swap brand artwork (see public/brand/).
// Run: node scripts/generate-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const outDir = join(process.cwd(), "public", "icons");
mkdirSync(outDir, { recursive: true });

const BG = "#14382a";

// The brand gift mark (64x64 art, content center ≈ (32, 30))
const gift = `
  <rect x="8" y="24" width="48" height="34" rx="6" fill="#e8503f"/>
  <rect x="8" y="18" width="48" height="14" rx="6" fill="#f2695a"/>
  <rect x="28" y="18" width="8" height="40" fill="#ffe9c9"/>
  <circle cx="24" cy="12" r="7" fill="none" stroke="#ffe9c9" stroke-width="5"/>
  <circle cx="40" cy="12" r="7" fill="none" stroke="#ffe9c9" stroke-width="5"/>`;

// scale < 1 shrinks the gift toward the center (maskable safe zone)
const appIconSvg = (scale = 1) => {
  const s = 5.5 * scale;
  const tx = 256 - 32 * s;
  const ty = 256 - 30 * s;
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" fill="${BG}"/>
  <g transform="translate(${tx} ${ty}) scale(${s})">${gift}</g>
</svg>`;
};

const ogSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${BG}"/>
  <g transform="translate(472 66) scale(4)">${gift}</g>
  <text x="600" y="430" text-anchor="middle" font-size="92" font-weight="700"
    font-family="Segoe UI, Arial, sans-serif" fill="#fdf6ea">Santa Swap</text>
  <text x="600" y="512" text-anchor="middle" font-size="34"
    font-family="Segoe UI, Arial, sans-serif" fill="#ffe9c9" opacity="0.85">Free Secret Santa with QR invites — no signup, no peeking</text>
</svg>`;

const jobs = [
  { file: "icon-192.png", size: 192, svg: appIconSvg(1) },
  { file: "icon-512.png", size: 512, svg: appIconSvg(1) },
  { file: "maskable-512.png", size: 512, svg: appIconSvg(0.8) },
  { file: "apple-touch-icon.png", size: 180, svg: appIconSvg(1) },
  { file: "favicon-32.png", size: 32, svg: appIconSvg(1) },
];

for (const { file, size, svg } of jobs) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(join(outDir, file));
  console.log(`✓ icons/${file} (${size}x${size})`);
}

await sharp(Buffer.from(ogSvg)).png().toFile(join(process.cwd(), "public", "og-image.png"));
console.log("✓ og-image.png (1200x630)");
