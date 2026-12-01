/**
 * Records the real pixel size of every project image referenced in
 * src/content/projects/*.md. Case-study pages use it for the image's width/height
 * attributes and the "FIG. 01 · 1899 × 934" caption.
 *
 * Run with `npm run images` after adding or changing a project image.
 * Pages still work without an entry; they just omit the size from the caption.
 */
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectsDir = path.join(root, 'src/content/projects');
const publicDir = path.join(root, 'public');
const manifestPath = path.join(root, 'src/data/project-images.json');

const files = (await readdir(projectsDir)).filter((file) => file.endsWith('.md'));
const images = new Set();
for (const file of files) {
  const source = await readFile(path.join(projectsDir, file), 'utf8');
  const match = source.match(/^image:\s*["']?([^"'\r\n]+)["']?\s*$/m);
  if (match) images.add(match[1].trim());
}

const manifest = {};
for (const image of [...images].sort()) {
  try {
    const { width, height } = await sharp(path.join(publicDir, image.replace(/^\//, ''))).metadata();
    manifest[image] = { width, height };
    console.log(`size   ${image} ${width}x${height}`);
  } catch (error) {
    console.warn(`skip   ${image}: ${error.message}`);
  }
}

await mkdir(path.dirname(manifestPath), { recursive: true });
await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`wrote  ${path.relative(root, manifestPath)} (${Object.keys(manifest).length} images)`);
