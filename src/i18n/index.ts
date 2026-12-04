// 语言与路由工具：组件统一从 URL 推导语言，无需逐级传参
import zh from './zh';
import en from './en';

export type Locale = 'zh' | 'en';
export type Copy = typeof zh;

export const LOCALES: Locale[] = ['zh', 'en'];
export const DEFAULT_LOCALE: Locale = 'zh';

const copies: Record<Locale, Copy> = { zh, en };

export function getLocaleFromUrl(url: URL): Locale {
  const seg = url.pathname.split('/')[1];
  return seg === 'en' ? 'en' : 'zh';
}

export function getCopy(locale: Locale): Copy {
  return copies[locale];
}

/** 站内链接按语言加前缀：中文无前缀，英文加 /en */
export function urlFor(path: string, locale: Locale): string {
  if (!path.startsWith('/')) path = `/${path}`;
  return locale === 'en' ? `/en${path}` : path;
}

/** 当前路径在另一种语言下的地址（语言切换器用） */
export function alternatePath(pathname: string, target: Locale): string {
  const stripped = pathname.replace(/^\/en(?=\/|$)/, '') || '/';
  return urlFor(stripped, target);
}

/** hreflang 用的语言代码 */
export const HREFLANG: Record<Locale, string> = { zh: 'zh-CN', en: 'en' };

export const LOCALE_META: Record<Locale, { lang: string; siteDescription: string }> = {
  zh: {
    lang: 'zh-CN',
    siteDescription: '全部免费的网页模板画廊 — 每个模板都附 AI 提示词，复制即可复刻',
  },
  en: {
    lang: 'en',
    siteDescription:
      'A free gallery of website & presentation templates — every template ships with a tuned AI prompt you can copy and remix.',
  },
};
