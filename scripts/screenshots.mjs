#!/usr/bin/env node
// 用 Playwright 给每个已发布模板生成 cover.png（1200×750，兼作 OG 图）
// 同时从首页截取 og-default.png（1200×630）
// 用法：npm run thumbs（首次需 npx playwright install chromium）
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const previewDir = join(root, 'public', 'preview');
const PORT = 4343;
const BASE = `http://localhost:${PORT}`;

const slugs = readdirSync(previewDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
  .map((d) => d.name)
  .filter((dir) => {
    try {
      const meta = JSON.parse(readFileSync(join(previewDir, dir, 'meta.json'), 'utf8'));
      return meta.status === 'published' && /^[a-z0-9-]+$/.test(meta.slug ?? dir);
    } catch {
      return false;
    }
  })
  .map((dir) => {
    const meta = JSON.parse(readFileSync(join(previewDir, dir, 'meta.json'), 'utf8'));
    return { dir, slug: meta.slug ?? dir };
  });

// 默认只补拍缺少 cover.png 的模板；--all 全部重拍
const forceAll = process.argv.includes('--all');
const targets = forceAll
  ? slugs
  : slugs.filter(({ dir }) => !existsSync(join(previewDir, dir, 'cover.png')));
console.log(`[thumbs] ${targets.length} 个模板需要截图（共 ${slugs.length} 个）`);

console.log('[thumbs] 启动 astro dev…');
const server = spawn('npx', ['astro', 'dev', '--port', String(PORT)], {
  cwd: root,
  stdio: 'ignore',
});

async function waitForServer(url, tries = 60) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  return false;
}

try {
  const up = await waitForServer(BASE);
  if (!up) throw new Error('dev server 未就绪');

  // 优先用随 Playwright 下载的浏览器；若未下载则回退到本机 Chrome
  let browser;
  try {
    browser = await chromium.launch();
  } catch {
    browser = await chromium.launch({ channel: 'chrome' });
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 } });

  for (const { dir, slug } of targets) {
    // load 偶发因字体 CDN 连接挂起而超时——降级 domcontentloaded 继续截屏，不因单个模板中断整批
    try {
      await page.goto(`${BASE}/preview/${slug}/index.html`, { waitUntil: 'load', timeout: 20000 });
    } catch {
      try {
        await page.goto(`${BASE}/preview/${slug}/index.html`, { waitUntil: 'domcontentloaded', timeout: 10000 });
      } catch {
        console.warn(`[thumbs] ${slug} 页面加载超时，跳过`);
        continue;
      }
    }
    // 重型 WebGL 模板（带 meta[name="wc-heavy"]）需要等待纹理/着色器编译与曝光稳定
    const heavy = await page.locator('meta[name="wc-heavy"]').count();
    if (heavy) {
      await page.waitForFunction(() => window.__ALLEY_READY__ === true, null, { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(2600);
    } else {
      await page.waitForTimeout(1800); // 等字体与动效进入稳定帧
    }
    await page.screenshot({ path: join(previewDir, dir, 'cover.png') });
    console.log(`[thumbs] ${slug}/cover.png`);
  }

  // 站点默认 OG 图：首页 Hero
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.goto(`${BASE}/`, { waitUntil: 'load', timeout: 20000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: join(root, 'public', 'og-default.png') });
  console.log('[thumbs] og-default.png');

  await browser.close();
} finally {
  server.kill('SIGTERM');
}
console.log('[thumbs] 完成');
