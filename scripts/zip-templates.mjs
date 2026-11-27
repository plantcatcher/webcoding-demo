#!/usr/bin/env node
// 把每个已发布模板打包成 public/zips/<slug>.zip
// 排除 meta.json 与 cover.png，交付纯净代码
import { readdirSync, readFileSync, mkdirSync, createWriteStream, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import archiver from 'archiver';

const root = fileURLToPath(new URL('..', import.meta.url));
const previewDir = join(root, 'public', 'preview');
const outDir = join(root, 'public', 'zips');
const EXCLUDE = new Set(['meta.json', 'cover.png']);

rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

const dirs = readdirSync(previewDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name);

let count = 0;
for (const dir of dirs) {
  const metaPath = join(previewDir, dir, 'meta.json');
  let meta;
  try {
    meta = JSON.parse(readFileSync(metaPath, 'utf8'));
  } catch {
    console.warn(`[zip] 跳过 ${dir}：meta.json 缺失或无效`);
    continue;
  }
  if (meta.status !== 'published') continue;

  const out = join(outDir, `${meta.slug ?? dir}.zip`);
  await new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 9 } });
    const stream = createWriteStream(out);
    stream.on('close', resolve);
    archive.on('error', reject);
    archive.pipe(stream);
    archive.glob('**/*', {
      cwd: join(previewDir, dir),
      ignore: [...EXCLUDE].map((f) => f),
    });
    archive.finalize();
  });
  count++;
  console.log(`[zip] ${meta.slug ?? dir}.zip`);
}
console.log(`[zip] 完成：${count} 个模板`);
