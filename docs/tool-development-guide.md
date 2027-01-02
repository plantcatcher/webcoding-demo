# WebCoding 在线工具开发指南

## 一个工具一个目录

只在 `src/tools/<slug>/` 内开发。目录名使用小写英文、数字和单连字符，发布后保持稳定。每个目录包含 `meta.json` 和 `Tool.astro`，可放同目录的模块、组件、样式和资源。不要修改公共注册表、路由、导航、广告、模板元数据或其他 Agent 的文件。

`src/data/tools.ts` 在构建时通过 Vite glob 发现目录。先写合法的 `{"status":"draft"}`，开发和测试完成后才改为 `published`。缺少发布标记的目录自动隐藏。已发布但字段无效、目录名无效或缺少组件时会输出警告并跳过。JSON 语法和 Astro 编译错误仍会影响构建。发布标记是人工质量确认，程序无法判断按钮是否真正可用。

## 元数据

以下为字段示例，按实际功能填写。复用同类工具的分类 ID 和双语名称。新分类直接随目录声明。`keywords`、`templates`、`related` 可省略。

```json
{
  "status": "draft",
  "category": { "id": "text", "zh": "文本处理", "en": "Text" },
  "zh": {
    "name": "文本去重",
    "title": "在线文本逐行去重与复制",
    "description": "删除重复行，保留首次出现的顺序，复制整理后的文本。",
    "keywords": ["重复行"],
    "steps": ["每行输入一项。", "点击去重，检查结果后复制。"],
    "faq": [{ "question": "保留哪一行？", "answer": "保留第一次出现的行。" }]
  },
  "en": {
    "name": "Remove duplicate lines",
    "title": "Remove duplicate lines online and copy the result",
    "description": "Keep the first occurrence of each line in its original order and copy the cleaned text.",
    "keywords": ["deduplicate"],
    "steps": ["Enter one item per line.", "Remove duplicates, review the result and copy it."],
    "faq": [{ "question": "Which line is kept?", "answer": "The first occurrence is kept." }]
  },
  "templates": [],
  "related": []
}
```

- `name` 用于卡片和 H1。两种语言分别写独立 SEO 标题和描述，不附站名。每种语言至少一条教程步骤和一组问答。
- `templates` 填相关已发布网页模板的 slug。工具和模板详情自动互链，PPT 和无效引用会被忽略。
- `related` 按优先级填其他工具的目录名。系统排除自身、草稿和重复项，按同分类补足至多六项。
- 中心在没有独立工具时提供现有组件模板搜索。发布首个工具后自动切换到工具分类和搜索。

## 组件与统计

`Tool.astro` 从 `Astro.props.locale` 读取 `'zh' | 'en'`。只渲染操作区，外层已提供 H1、面包屑、SEO、教程、FAQ 和推荐。使用项目 Tailwind 色彩和局部样式，给输入框提供标签，支持键盘、触屏、长文本换行和错误提示。所有文案和导出反馈均需双语。使用浏览器本地处理，无需登录、付费 API 或服务端。不要将用户内容写入 HTML 或发送到统计服务。

在组件的普通 `<script>` 中导入以下函数，在对应操作成功时分别调用，动作名用固定英文标识。不要在初始化、输入、失败或取消时触发，不要重复绑定。

```ts
import { trackTool } from '../../lib/tool-events';
// 生成有效结果后
trackTool('tool_use', 'deduplicate');
// 复制成功或触发有效文件下载后
trackTool('tool_export', 'copy');
```

两类事件自动携带 `tool_slug`、`locale` 和 `action`。推荐区自动推送 `tool_recommendation_click`，包含 `tool_slug`、`locale`、`source_type`、`source_slug`、`target_type`、`target_slug` 和组内从 1 开始的 `position`。这里只负责 dataLayer，不需要改 GTM 或广告脚本。

## 发布前验证

1. 在本地临时设为 `published`，验证 `/tools/<slug>/` 与 `/en/tools/<slug>/`，语言切换、搜索、分类、教程、FAQ 和双向推荐都要检查。未通过时恢复 `draft`。
2. 在桌面和窄屏测试正常输入、空值、异常值、重复操作和实际导出。检查 `window.dataLayer` 中的事件次数、语言、来源和目标，确保没有用户输入或文件名。
3. 直接构建，跳过完整 prebuild。

```bash
npx astro build
```

4. 检查 `dist` 中的两种语言详情页及 `dist/sitemap-*.xml`。静态路由由现有 `@astrojs/sitemap` 自动收录，无需维护 URL 列表。不得提交测试目录、占位工具或未完成的发布项。
