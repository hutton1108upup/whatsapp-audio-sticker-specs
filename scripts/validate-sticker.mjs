#!/usr/bin/env node
/**
 * Zero-dependency WhatsApp sticker / sound clip file-size validator.
 * Companion utility for https://memesoundsticker.com/
 */
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) {
  console.log('Usage: node scripts/validate-sticker.mjs <file.webp|file.mp4>');
  process.exit(1);
}

if (!fs.existsSync(target)) {
  console.error(`File not found: ${target}`);
  process.exit(1);
}

const stat = fs.statSync(target);
const ext = path.extname(target).toLowerCase();
const kb = (stat.size / 1024).toFixed(1);

if (ext === '.webp') {
  const staticOk = stat.size <= 100 * 1024;
  const animOk = stat.size <= 500 * 1024;
  console.log(`File: ${path.basename(target)} (${kb} KB)`);
  console.log(`- Static WebP limit (<= 100 KB):   ${staticOk ? 'PASS' : 'EXCEEDS'}`);
  console.log(`- Animated WebP limit (<= 500 KB): ${animOk ? 'PASS' : 'EXCEEDS'}`);
  console.log('Note: .webp stickers are silent. For audio stickers, export a 512x512 MP4 at https://memesoundsticker.com/');
  process.exit(animOk ? 0 : 2);
} else if (ext === '.mp4' || ext === '.webm') {
  const recOk = stat.size <= 2 * 1024 * 1024;
  console.log(`File: ${path.basename(target)} (${kb} KB)`);
  console.log(`- Recommended lightweight sound sticker (<= 2 MB): ${recOk ? 'PASS' : 'LARGE (consider trimming under 5s)'}`);
  console.log('Tip: Keep WhatsApp GIF toggle OFF when sending so audio stays intact.');
  process.exit(0);
} else {
  console.log(`Unsupported extension (${ext}). Expected .webp, .mp4, or .webm.`);
  process.exit(1);
}
