// 分类 / 类型 / 风格标签的英文翻译，与 consts.ts 的中文一一对应
import type { Category, TemplateKind, Style } from '../consts';
import type { Locale } from './index';

export const CATEGORIES_EN: Record<Category, string> = {
  landing: 'Landing Pages',
  dashboard: 'Dashboards',
  blog: 'Blogs',
  portfolio: 'Portfolios',
  ecommerce: 'E-commerce',
  component: 'Components',
  slides: 'Presentations',
};

export const KIND_LABELS_EN: Record<TemplateKind, string> = {
  web: 'Web Template',
  slides: 'PPT Template',
};

export const STYLES_EN: Record<Style, string> = {
  business: 'Business',
  academic: 'Academic',
  artistic: 'Artistic',
  vibrant: 'Vibrant',
  tech: 'Tech',
  minimal: 'Minimal',
  neon: 'Neon',
  playful: 'Playful',
  vintage: 'Vintage',
  chinese: 'Chinese Aesthetic',
  zen: 'Wabi-sabi',
  noir: 'Noir',
  geometric: 'Geometric',
  luxe: 'Luxe',
  formal: 'Formal',
  fresh: 'Fresh',
};

import { CATEGORIES, KIND_LABELS, STYLES } from '../consts';

export function categoryLabel(key: Category, locale: Locale): string {
  return locale === 'en' ? CATEGORIES_EN[key] : CATEGORIES[key];
}

export function kindLabel(key: TemplateKind, locale: Locale): string {
  return locale === 'en' ? KIND_LABELS_EN[key] : KIND_LABELS[key];
}

export function styleLabel(key: Style, locale: Locale): string {
  return locale === 'en' ? STYLES_EN[key] : STYLES[key];
}

export function filterLabels(locale: Locale): { all: string; web: string; slides: string } {
  return locale === 'en'
    ? { all: 'All Templates', web: 'Web Templates', slides: 'PPT Templates' }
    : { all: '全部模板', web: '网页模板', slides: 'PPT 模板' };
}
