#!/usr/bin/env node
/**
 * npm run popularity -- ./views.json
 * 仅从本地只读统计导出导入，不请求 vercount。无参数时保留快照。
 * UTF-8 JSON 示例：{"views":{"ai-saas-landing":42}}
 * 键为已发布模板 slug，值为中英文详情页累计 PV 之和（非负安全整数）。
 * 可只提供部分模板，遗漏项沿用旧值。空数据、未知模板、计数回退或
 * 任一非法值均整批拒绝。updatedAt 记录实际更新的 UTC 日期。
 */
import { readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/popularity.json');

function readViews(path) {
  const views = JSON.parse(readFileSync(path, 'utf8'))?.views;
  if (!views || typeof views !== 'object' || Array.isArray(views) || !Object.keys(views).length) {
    throw new Error(`${path} 缺少非空 views 对象`);
  }
  for (const [slug, count] of Object.entries(views)) {
    if (!/^[a-z0-9][a-z0-9_-]*$/.test(slug) || !Number.isSafeInteger(count) || count < 0) {
      throw new Error(`${path} 中的模板或浏览量无效：${slug}`);
    }
  }
  return views;
}

function main(args) {
  if (!args.length) {
    console.log('[popularity] 保留现有快照。导入用法：npm run popularity -- ./views.json');
    return;
  }
  if (args.length !== 1 || /^[a-z][a-z0-9+.-]*:\/\//i.test(args[0])) {
    throw new Error('请提供一个本地 JSON 文件路径');
  }
  const incoming = readViews(args[0]);
  const views = readViews(outPath);
  let changed = false;
  for (const [slug, count] of Object.entries(incoming)) {
    const meta = JSON.parse(readFileSync(join(root, 'public/preview', slug, 'meta.json'), 'utf8'));
    if (meta.slug !== slug || meta.status !== 'published') throw new Error(`模板未发布或不匹配：${slug}`);
    if (count < views[slug]) throw new Error(`累计浏览量回退：${slug}`);
    if (count !== views[slug]) changed = true;
    views[slug] = count;
  }
  if (!changed) return console.log('[popularity] 热度无变化，保留现有快照');

  const payload = {
    updatedAt: new Date().toISOString().slice(0, 10),
    views: Object.fromEntries(Object.entries(views).sort((a, b) => b[1] - a[1])),
  };
  const temp = `${outPath}.${process.pid}.tmp`;
  try {
    writeFileSync(temp, JSON.stringify(payload, null, 2) + '\n', { flag: 'wx' });
    renameSync(temp, outPath);
  } catch (error) {
    if (error.code !== 'EEXIST') rmSync(temp, { force: true });
    throw error;
  }
  console.log(`[popularity] 已导入 ${Object.keys(incoming).length} 条记录`);
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error('[popularity] 导入失败，保留原快照。', error.message);
  process.exitCode = 1;
}
