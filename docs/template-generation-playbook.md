# 模板批量生成 Playbook

目标是稳定、快速地批量产出高质量模板。每套模板的完整交付物：

```
public/preview/<slug>/
  index.html      # 结构
  style.css       # 样式
  app.js          # 交互
  meta.json       # 元数据 + AI 复刻提示词
  cover.png       # 截图（由 npm run thumbs 自动生成，不要手写）
```

## 硬性约束（所有模板必须满足）

1. **零外部资源**：除 Google Fonts 外不引用任何外部资源。所有视觉（图片、插画、纹理、图标）必须用 CSS / SVG / emoji 绘制。绝不引用 Unsplash、占位图服务等外链图片。
   - **例外（2026-12-04 起，用户确认的地图批次）**：地图类模板允许接入免密钥的免费地图 API——Leaflet（unpkg.com）、Esri 瓦片（server.arcgisonline.com，含街道/地形/卫星/浅灰/深灰等图层）、Photon 地理编码（photon.komoot.io）、USGS 地震数据（earthquake.usgs.gov）。注意 tile.openstreetmap.org 与 nominatim.openstreetmap.org 在本机网络不可达，不要作为瓦片/编码源；CARTO 瓦片已改为必须 API key（无水印瓦片不再可用），也不要使用。此类模板必须做 `typeof L === 'undefined'` 离线降级（地图区显示「需要联网」占位且零 console 报错），meta.json 描述中注明需联网。除地图服务外其余视觉仍必须 CSS/SVG/emoji 绘制。
2. **纯静态三件套**：HTML + CSS + JS，不用框架、不用构建工具。zip 下载解压双击即可运行。
3. **全中文文案**：虚构品牌名要有记忆点（如「野 cups」「灵犀」），文案要像真实企业写的，不要 Lorem ipsum 式占位感。
4. **min-width 375px 不破版**：响应式必须适配手机，常见的断点是 960px / 860px / 640px。
5. **尊重 `prefers-reduced-motion`**：关闭动画、静态展示动态内容、滚动数字直接落定终值。
6. **meta.json 字段**（见 `_template/meta.json`）：
   - `slug` 与目录名一致，`^[a-z0-9-]+$`
   - `prompt` 字段必须是一段**极其详尽**的中文提示词（参考 `ai-saas-landing` 的长度与细节度）：写清配色（带具体色值）、结构（逐区块）、交互（逐效果）、字体、响应式断点、reduced-motion 行为。这是本站的核心卖点，是用户付费感知的价值，不能偷懒。
   - `status` 先写 `"draft"`，人工/自动验收后改 `"published"`
   - `createdAt` 用当天日期
7. **写完必须自检**（生成者自己用浏览器验证，不要依赖下游）：
   - 页面无 console 报错
   - 所有交互可点（手风琴、筛选、轮播、表单等）
   - 375px 宽不破版、无横向滚动条
   - 首屏视觉密度足够（截图就是 cover.png，是模板的门面）

## 质量基准

参考现有最佳模板（按品类）：

- 落地页：`ai-saas-landing`（打字机演示卡、Bento 网格、spotlight 跟随）
- 餐饮：`cafe-roastery`（纯 CSS 咖啡杯插画、蒸汽动画）
- 仪表盘：`skyline-dashboard`（KPI 滚动数字、SVG 雷达）
- 电商：`qiwu-store`
- 作品集：`studio-folio`（自定义光标、案例抽屉）

**每个模板至少要有 2-3 个"哇塞"交互点**，不能只是静态排版。例如：打字机、滚动数字、鼠标跟随光效、视差、纯 CSS 插画动画、拖拽、实时筛选、模拟播放器。

## 生成流程（批量执行时）

1. 每套模板一个 slug 目录，写完三件套 + meta.json（status: draft）
2. 用浏览器打开 `/preview/<slug>/index.html` 自检（见上）
3. 修完问题后把 status 改为 `published`
4. 全部完成后跑一次：
   ```bash
   npm run thumbs   # 生成所有 cover.png
   ```
   （zip 打包是 prebuild 自动跑的，本地验证可以手动 `npm run zip`）
5. 更新 `src/data/site.ts` 的 CHANGELOG 和本站版本号
6. 提交

## 题材借鉴原则

参考 mobanwang 等模板站的**品类和题材热度**是合法且必要的市场调研，但：

- ✅ 借鉴题材、布局模式、交互创意、设计趋势
- ❌ 不复制任何代码、图片、文案、具体视觉设计

我们的差异化：每个模板附带 AI 复刻提示词 + 纯 CSS 零依赖 + 中文原创文案。
