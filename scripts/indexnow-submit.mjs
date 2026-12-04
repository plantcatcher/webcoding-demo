#!/usr/bin/env node
// IndexNow 主动推送：把 sitemap 里全部 URL 提交给 Bing/IndexNow 联盟
// 用法: node scripts/indexnow-submit.mjs（密钥文件需已部署到线上）
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const keyFile = readdirSync(join(root, 'public')).find(
  (f) => f.endsWith('.txt') && f !== 'robots.txt',
);
if (!keyFile) throw new Error('未找到 public/ 下的 IndexNow 密钥文件');
const KEY = keyFile.replace('.txt', '');
const HOST = 'webcoding.com.cn';

const xml = await (await fetch(`https://${HOST}/sitemap-0.xml`)).text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`[indexnow] sitemap URL 数: ${urls.length}`);

// 注意：api.indexnow.org 对新密钥有验证延迟常返回 403，用 Bing 官方端点更稳
const res = await fetch('https://www.bing.com/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  }),
});
console.log(`[indexnow] 提交结果: HTTP ${res.status}（200=已接收）`);
