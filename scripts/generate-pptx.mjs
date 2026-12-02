#!/usr/bin/env node
// 为每套「演示文稿」模板生成可编辑的 .pptx 文件（PowerPoint / WPS 可直接打开修改）
// 输出：public/pptx/<slug>.pptx
// 内容在 scripts/pptx/<slug>.mjs 中定义；本脚本只负责调度与写出。
import { readdirSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { injectAnimations } from './pptx-animate.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const srcDir = join(root, 'scripts', 'pptx');
const outDir = join(root, 'public', 'pptx');
mkdirSync(outDir, { recursive: true });

const files = readdirSync(srcDir)
  .filter((f) => f.endsWith('.mjs'))
  .sort();

let count = 0;
for (const file of files) {
  const mod = await import(pathToFileURL(join(srcDir, file)).href);
  if (typeof mod.build !== 'function') {
    console.warn(`[pptx] 跳过 ${file}：缺少 build() 导出`);
    continue;
  }
  const slug = basename(file, '.mjs');
  const pptx = await mod.build();
  const raw = await pptx.write({ outputType: 'nodebuffer' });
  const { buf, animated } = await injectAnimations(Buffer.from(raw));
  const path = join(outDir, `${slug}.pptx`);
  writeFileSync(path, buf);
  const size = (statSync(path).size / 1024).toFixed(1);
  console.log(`[pptx] ${slug}.pptx (${size} KB，${animated} 个入场动画)`);
  count++;
}
console.log(`[pptx] 完成：${count} 个文件`);
