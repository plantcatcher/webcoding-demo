#!/usr/bin/env node
/**
 * 构建期热度聚合：vercount（不蒜子兼容服务）只能逐页读取浏览量，
 * 浏览器端无法批量查询，因此本脚本在构建前批量抓取每个模板
 * 详情页（中文 + 英文路径）的 page_pv，汇总写入 src/data/popularity.json，
 * 供模板列表按热度排序、卡片展示浏览量使用。
 *
 * 关键设计：
 * - vercount 没有只读接口，每次查询会使该页计数 +1，但返回值
 *   是加完之后的数，因此脚本统一减 1 还原真实浏览量，查询本身
 *   对数据无影响，每次构建可以放心全量刷新。
 * - 接口限流 80 次/分钟/IP，脚本按 ~55 次/分钟节流，429 自动等待重试。
 * - 服务不可用时保留旧数据，构建不会失败。
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

if (process.env.SKIP_POPULARITY) {
  console.log('[popularity] SKIP_POPULARITY 已设置，跳过热度抓取');
  process.exit(0);
}

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outPath = join(root, 'src/data/popularity.json');
const API = 'https://events.vercount.one/api/v2/log';
const HOST = 'https://webcoding.com.cn';
const TIMEOUT = 8000;
// 限流 80 次/分钟，留余量按 1100ms/次（约 55 次/分钟）
const INTERVAL = 1100;
const MAX_MINUTES = 12;

// 与 src/data/templates.ts 相同的来源：public/preview/<slug>/meta.json
function listSlugs() {
  const previewDir = join(root, 'public/preview');
  return readdirSync(previewDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
    .filter((d) => {
      try {
        const meta = JSON.parse(readFileSync(join(previewDir, d.name, 'meta.json'), 'utf8'));
        return meta.status !== 'published' ? false : meta.slug === d.name;
      } catch {
        return false;
      }
    })
    .map((d) => d.name);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function pageViews(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, isNewUv: false }),
      signal: ctrl.signal,
    });
    if (res.status === 429) return 'rate-limited';
    if (!res.ok) return null;
    const json = await res.json();
    const data = json.data ?? json;
    return Number(data.page_pv ?? 0);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// 顺序执行 + 节流；429 时等待 25 秒重试一次
// 注意：vercount 无只读接口，查询本身计数 +1，返回值减 1 还原真实浏览量
async function fetchSlug(slug) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const zh = await pageViews(`${HOST}/templates/${slug}/`);
    await sleep(INTERVAL);
    const en = await pageViews(`${HOST}/en/templates/${slug}/`);
    await sleep(INTERVAL);
    if (zh !== 'rate-limited' && en !== 'rate-limited') {
      if (zh === null && en === null) return null;
      return (zh === null ? 0 : Math.max(0, zh - 1)) + (en === null ? 0 : Math.max(0, en - 1));
    }
    if (attempt === 0) {
      console.log('[popularity] 触发限流，等待 25 秒…');
      await sleep(25000);
    }
  }
  return null;
}

async function main() {
  const slugs = listSlugs();

  let previous = {};
  try {
    previous = JSON.parse(readFileSync(outPath, 'utf8')).views ?? {};
  } catch {
    /* 首次运行 */
  }

  // 全量刷新所有模板（查询不污染数据，见上方说明）；失败的沿用旧值
  const missing = slugs;
  console.log(`[popularity] 共 ${slugs.length} 个模板，全量刷新（每模板 2 次请求，预计 ${Math.ceil((slugs.length * 2 * INTERVAL) / 60000)} 分钟）`);

  const views = { ...previous };
  let failed = 0;
  const deadline = Date.now() + MAX_MINUTES * 60 * 1000;

  for (let i = 0; i < missing.length; i++) {
    if (Date.now() > deadline) {
      console.warn('[popularity] 超过时间预算，剩余模板沿用旧值');
      break;
    }
    const slug = missing[i];
    const total = await fetchSlug(slug);
    if (total === null) {
      failed++;
    } else {
      views[slug] = total;
    }
    if ((i + 1) % 10 === 0) console.log(`[popularity] ${i + 1}/${missing.length}`);
  }

  // 下架/删除的模板从数据中剔除
  for (const key of Object.keys(views)) {
    if (!slugs.includes(key)) delete views[key];
  }

  if (Object.keys(views).length === 0) {
    console.warn('[popularity] 无任何数据，跳过写入');
    process.exit(0);
  }

  const payload = {
    updatedAt: new Date().toISOString().slice(0, 10),
    views: Object.fromEntries(Object.entries(views).sort((a, b) => b[1] - a[1])),
  };
  writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n');
  console.log(
    `[popularity] 已写入 ${Object.keys(views).length} 条${failed ? `，${failed} 个失败（下次构建重试）` : ''}`,
  );
}

main();
