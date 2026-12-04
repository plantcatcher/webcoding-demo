# SEO 上线清单（2026-12-04 部署后）

已完成 ✅ 和待手动操作 ⬜ 两部分。

## 已完成（自动化部分）

- [x] 全站部署上线：https://webcoding.com.cn（Cloudflare 托管，push main 自动构建）
- [x] 112 个模板 + /en 英文站全量上线，258 个页面
- [x] sitemap：https://webcoding.com.cn/sitemap-index.xml（258 URL，含 hreflang 双语互链）
- [x] robots.txt 放行 + sitemap 引用
- [x] canonical / hreflang / og 标签齐全
- [x] IndexNow 密钥文件已部署，推送脚本：`node scripts/indexnow-submit.mjs`

## 待手动操作（需要账号，按优先级排序）

### 1. Google Search Console（最重要）
1. 打开 https://search.google.com/search-console 用 Google 账号登录
2. 添加资源 → 选「网址前缀」→ 输入 `https://webcoding.com.cn`
3. 验证方式选「HTML 文件」，下载 google*.html 文件，放进 `public/` 提交推送即可（Cloudflare 自动部署）——或者用「HTML 标记」方式把 meta 标签加进 `src/layouts/BaseLayout.astro`
4. 验证通过后：站点地图 → 提交 `sitemap-index.xml`
5. （可选）用「网址检查」对首页和几个热门模板页手动「请求编入索引」加速

### 2. Bing Webmaster Tools
1. 打开 https://www.bing.com/webmasters 登录
2. 可以直接「从 Google Search Console 导入」（最省事）
3. 或手动添加站点 + 提交 sitemap
4. IndexNow 推送我已用脚本完成，Bing 通常几小时到几天内开始收录

### 3. 百度搜索资源平台（中文流量主战场）
1. 打开 https://ziyuan.baidu.com 注册/登录
2. 添加网站 `webcoding.com.cn`，验证方式选文件验证，把验证文件放进 `public/` 推送
3. 提交 sitemap（注意：百度对新站的 sitemap 支持需要一定权重，初期主要靠普通收录推送）
4. 「普通收录 → API 提交」拿到推送 token 后告诉我，我可以写个自动推送脚本（每次发版自动推新 URL）

### 4. 修补项
- **`www.webcoding.com.cn` 无 DNS 记录**：很多用户会习惯性输 www。到 Cloudflare DNS 加一条 `www` 的 CNAME 指向主域，并在 Pages 自定义域里加上 www 域名（或做 301 跳转）
- GTM（GTM-W2M5RMMZ）已在站点头部，确认 GTM 容器里挂了 GA4 或你要用的统计工具

## 后续每次发版

提交推送后跑一次：

```bash
node scripts/indexnow-submit.mjs
```

即可把最新 sitemap 全量推给 Bing 系搜索引擎。Google 靠 GSC 的 sitemap 自动抓取，无需每次手动操作。
