export const SITE_TITLE = 'WebCoding';
export const SITE_DESCRIPTION = '全部免费的网页模板画廊 — 每个模板都附 AI 提示词，复制即可复刻';
export const SITE_URL = 'https://webcoding.com.cn';
export const GITHUB_REPO = 'https://github.com/plantcatcher/webcoding-demo';

export const CATEGORIES = {
  landing: '落地页',
  dashboard: '仪表盘',
  blog: '博客',
  portfolio: '作品集',
  ecommerce: '电商',
  component: '组件',
  slides: '演示文稿',
} as const;

export type Category = keyof typeof CATEGORIES;

/** 模板交付形态：网页 / 浏览器版幻灯片 */
export type TemplateKind = 'web' | 'slides';

export const KIND_LABELS: Record<TemplateKind, string> = {
  web: '网页模板',
  slides: 'PPT 模板',
};

/** 首页 / 列表页 / 导航使用的资源类型切换 */
export const FILTERS = [
  { key: 'all', label: '全部模板' },
  { key: 'web', label: '网页模板' },
  { key: 'slides', label: 'PPT 模板' },
] as const;

export type FilterKey = (typeof FILTERS)[number]['key'];
