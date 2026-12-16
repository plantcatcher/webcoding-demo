#!/usr/bin/env node
// 静态模板自检：console 报错 / JS 异常 / 1280 与 375 两档横向溢出 / 外链资源检查
// 用法: node scripts/check-template.mjs <slug> [<slug>...]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const slugs = process.argv.slice(2);
if (!slugs.length) {
  console.error('用法: node scripts/check-template.mjs <slug>...');
  process.exit(2);
}

// 优先用随 Playwright 下载的浏览器；若未下载则回退到本机 Chrome，避免自检因缺二进制中断
let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}
let fail = 0;

for (const slug of slugs) {
  const dir = join(root, 'public', 'preview', slug);
  const problems = [];
  const report = [];

  // --- 静态外链检查：除 Google Fonts 与免费地图 API 白名单外不允许任何 http(s) 资源 ---
  // 地图批次（第七批起）经用户确认接入真实免费地图服务：Leaflet CDN、Esri 瓦片、
  // Photon 地理编码、USGS 地震数据——全部免密钥。
  // 注意：CARTO 瓦片自 2026 年起要求 API key（会返回 "API KEY REQUIRED" 水印瓦片），不再列入白名单。
  const EXTERNAL_ALLOW = /fonts\.(googleapis|gstatic)\.com|w3\.org|unpkg\.com|server\.arcgisonline\.com|photon\.komoot\.io|earthquake\.usgs\.gov/;
  for (const f of readdirSync(dir)) {
    if (!/\.(html|css|js)$/.test(f)) continue;
    const src = readFileSync(join(dir, f), 'utf8');
    const urls = src.match(/https?:\/\/[^\s"'<>)\]]+/g) ?? [];
    for (const u of urls) {
      if (!EXTERNAL_ALLOW.test(u)) {
        problems.push(`${f}: 外链资源 ${u.slice(0, 90)}`);
      }
    }
    // 中文残留检查（仅针对英文模板：index.html 声明 lang="en" 时，>20 个汉字视为问题；中文模板不适用）
    const htmlSrc = f === 'index.html' ? src : (existsSync(join(dir, 'index.html')) ? readFileSync(join(dir, 'index.html'), 'utf8') : '');
    const isEnglish = /<html[^>]*lang="en/.test(htmlSrc);
    if (isEnglish) {
      const zh = (src.match(/[一-鿿]/g) ?? []).length;
      if (zh > 20) problems.push(`${f}: 含 ${zh} 个汉字（英文模板应全英文文案）`);
    }
  }

  // --- 浏览器检查 ---
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

  for (const vp of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(vp);
    // 用 load 而非 networkidle：Google Fonts 的多子集字体加载会让 networkidle 超时（与 screenshots.mjs 同款修复）
    // load 偶发也会因字体连接挂起而超时——降级 domcontentloaded 继续检查，不因单个模板中断整批
    try {
      await page.goto(pathToFileURL(join(dir, 'index.html')).href, { waitUntil: 'load', timeout: 15000 });
    } catch {
      try {
        await page.goto(pathToFileURL(join(dir, 'index.html')).href, { waitUntil: 'domcontentloaded', timeout: 10000 });
      } catch {
        problems.push('页面加载超时');
        continue;
      }
    }
    // 重型 WebGL 模板：等待首帧就绪，确保能捕获初始化阶段的 console 报错
    const heavy = await page.locator('meta[name="wc-heavy"]').count();
    if (heavy) {
      await page.waitForFunction(() => window.__ALLEY_READY__ === true, null, { timeout: 30000 }).catch(() => {});
      await page.waitForTimeout(600);
    } else {
      await page.waitForTimeout(1200);
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    if (overflow > 1) problems.push(`${vp.width}px 宽横向溢出 ${overflow}px`);
    const bodyH = await page.evaluate(() => document.body.scrollHeight);
    report.push(`${vp.width}px ok, height=${bodyH}`);
  }

  if (errors.length) problems.push(`console/JS 报错:\n    ${[...new Set(errors)].slice(0, 5).join('\n    ')}`);
  await page.close();

  if (problems.length) {
    fail++;
    console.log(`✗ ${slug}\n  - ${problems.join('\n  - ')}`);
  } else {
    console.log(`✓ ${slug} (${report.join(' / ')})`);
  }
}

await browser.close();
process.exit(fail ? 1 : 0);
