export const SITE_TITLE = 'WebCoding';
export const SITE_DESCRIPTION = '全部免费的网页模板画廊 — 每个模板都附 AI 提示词，复制即可复刻';
export const SITE_URL = 'https://webcoding.com.cn';
export const GITHUB_REPO = 'https://github.com/zayn/webcoding'; // TODO: 发布时换成真实仓库

export const CATEGORIES = {
  landing: '落地页',
  dashboard: '仪表盘',
  blog: '博客',
  portfolio: '作品集',
  ecommerce: '电商',
  component: '组件',
} as const;

export type Category = keyof typeof CATEGORIES;
