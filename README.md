# WebCoding

全部免费的网页与演示文稿模板画廊 —— 每个模板都可在线预览、下载 ZIP，并附带 AI 复刻提示词。

域名：<https://webcoding.com.cn>

## 站点模块

| 路径 | 作用 |
| --- | --- |
| `/templates/` | 全部模板，支持网页 / PPT 类型与分类双重筛选 |
| `/categories/slides/` | 演示文稿（PPT）分类 |
| `/docs/` | 使用文档 + FAQ（含幻灯片键盘操作说明） |
| `/team/` · `/about/` | 团队介绍与关于我们 |
| `/changelog/` | 版本更新日志 |
| `/quality/` | 质量承诺与公开路线图 |
| `/status/` | 服务运行状态与历史事件 |
| `/feedback/` | 反馈表单，生成摘要并可直达 GitHub Issue |

## 技术栈

- Astro 5（静态生成）+ Tailwind CSS v4（`@tailwindcss/vite`）
- 模板为纯 HTML/CSS/JS，存放在 `public/preview/<slug>/`，无需构建即可 iframe 预览

## 常用命令

```bash
npm run dev         # 本地开发
npm run build       # 构建到 dist/（prebuild 自动抓热度 + 生成 zip/pptx）
npm run zip         # 单独打包所有已发布模板 → public/zips/
npm run thumbs      # 用 Playwright 自动生成 cover.png 和 og-default.png
npm run popularity  # 单独刷新模板热度数据 → src/data/popularity.json
```

## 浏览量统计与热度排序

- 计数用的是 **vercount**（不蒜子兼容服务，官方 busuanzi 接口已失效），
  在 `BaseLayout.astro` 注入，**仅生产域名生效**，本地/预览环境不计数、不显示。
- 详情页展示该页实时浏览量（`busuanzi_container_page_pv`），页脚展示全站 PV/UV。
- vercount 没有批量查询接口，模板列表的「最热」排序与卡片浏览量徽章
  依赖**构建期快照**：`scripts/fetch-popularity.mjs` 逐页抓取中/英详情页 PV 合并
  写入 `src/data/popularity.json`（查询本身会计数 +1，脚本已减 1 还原，可安全重复跑）。
- 接口限流 80 次/分钟/IP，全量刷新约需 6 分钟，429 自动等待重试；
  服务不可用时沿用旧数据，不会导致构建失败。
- CI 构建如需提速可设环境变量 `SKIP_POPULARITY=1` 跳过抓取（沿用仓库内旧数据）。

## 新增一个模板

1. 复制 `public/preview/_template/` 为 `public/preview/<你的-slug>/`（slug 用小写连字符）
2. 在里面开发模板：`index.html` / `style.css` / `app.js`，保持零依赖
3. 填好 `meta.json`（title/description/category/tags/prompt…），把 `status` 改为 `"published"`
   - 演示文稿模板设 `"kind": "slides"`、`"category": "slides"`、`"slides": <页数>`
   - 可复制 `pitch-deck/` 的 `app.js` 复用翻页 / 总览交互
4. 如果是演示文稿模板，在 `scripts/pptx/<slug>.mjs` 写 PPTX 生成逻辑（导出 `build()`）
5. `npm run thumbs` 生成封面，`npm run zip` / `npm run pptx`，或直接 `npm run build`（prebuild 自动跑前两者）
6. 模板详情页、分类页、首页卡片会自动出现——无需改代码

运营信息（团队、更新日志、FAQ、质量标准、路线图、服务状态）集中在 `src/data/site.ts`。

## 目录约定

| 路径 | 作用 |
| --- | --- |
| `public/preview/<slug>/` | 模板源码（iframe 预览 + zip 打包的唯一来源） |
| `scripts/pptx/<slug>.mjs` | PPTX 生成脚本（PptxGenJS），构建时输出 `public/pptx/<slug>.pptx` |
| `scripts/pptx-animate.mjs` | 向 PPTX 注入放映动画（淡入切换 + 元素级联入场）的 OOXML 后处理 |
| `src/data/templates.ts` | 注册表：glob 所有 meta.json + zod 校验 |
| `src/data/popularity.json` | 模板浏览量构建期快照（由 `fetch-popularity.mjs` 生成） |
| `src/content/copy.ts` | 全站中文文案 |
| `src/consts.ts` | 站点名、分类、GitHub 仓库地址 |

## 环境注意

本机 `~/opt/bin/npm` 是坏 shim，请保证 `~/.local/bin` 在 PATH 前面（`.claude/launch.json` 已用绝对路径）。
