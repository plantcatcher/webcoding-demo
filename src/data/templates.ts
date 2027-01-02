import { z } from 'astro:schema';
import { CATEGORIES, type Category } from '../consts';

const metaSchema = z.object({
  title: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  description: z.string(),
  category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
  tags: z.array(z.string()).default([]),
  tech: z.array(z.string()).default([]),
  /** 缺省视为网页模板，兼容旧 meta.json */
  kind: z.enum(['web', 'slides']).default('web'),
  /** 幻灯片张数，仅 slides 使用 */
  slides: z.number().int().min(1).optional(),
  prompt: z.string(),
  /** 视觉风格大类，仅 slides 模板使用，用于风格筛选 */
  style: z.string().optional(),
  /** 英文翻译（可选）：英文站点优先使用，缺省时回退中文 */
  title_en: z.string().optional(),
  description_en: z.string().optional(),
  tags_en: z.array(z.string()).optional(),
  prompt_en: z.string().optional(),
  createdAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  featured: z.boolean().default(false),
  status: z.enum(['published', 'draft']).default('published'),
});

export type TemplateMeta = z.infer<typeof metaSchema>;

// 构建期由 scripts/fetch-popularity.mjs 生成的全站浏览量汇总（不蒜子/vercount 数据）
import popularityData from './popularity.json';

const popularity: Record<string, number> = (popularityData as { views?: Record<string, number> }).views ?? {};

export interface Template extends TemplateMeta {
  previewUrl: string;
  coverUrl: string;
  zipUrl: string;
  /** 演示文稿模板专属：可在 PowerPoint / WPS 中编辑的 .pptx 文件 */
  pptxUrl?: string;
  /** 详情页累计浏览量（中英文合并，构建期快照；无数据时为 0） */
  views: number;
}

// 模板原始文件即唯一事实来源：public/preview/<slug>/
const metaModules = import.meta.glob<Record<string, unknown>>(
  '/public/preview/*/meta.json',
  { eager: true, import: 'default' },
);

export function getAllTemplates(): Template[] {
  const templates: Template[] = [];
  for (const [path, raw] of Object.entries(metaModules)) {
    const dir = path.split('/').at(-2) ?? '';
    if (dir.startsWith('_')) continue; // 脚手架目录
    const parsed = metaSchema.safeParse(raw);
    if (!parsed.success) {
      console.warn(`[templates] 跳过无效 meta: ${path}`, parsed.error.issues);
      continue;
    }
    const meta = parsed.data;
    if (meta.status !== 'published') continue;
    templates.push({
      ...meta,
      previewUrl: `/preview/${meta.slug}/index.html`,
      coverUrl: `/preview/${meta.slug}/cover.png`,
      zipUrl: `/zips/${meta.slug}.zip`,
      ...(meta.kind === 'slides' ? { pptxUrl: `/pptx/${meta.slug}.pptx` } : {}),
      views: popularity[meta.slug] ?? 0,
    });
  }
  return templates.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getTemplate(slug: string): Template | undefined {
  return getAllTemplates().find((t) => t.slug === slug);
}

// Preserve topic signals (SaaS, 定价, etc.) while discounting ubiquitous tags like PPT.
function tagKey(tag: string) {
  return tag.toLowerCase().replace(/\s+/g, '');
}

// Stable, source-specific tie breaker: equal matches should not all promote the newest item.
function tieBreak(source: string, target: string) {
  let hash = 2166136261;
  for (const char of `${source}:${target}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  return hash >>> 0;
}

export function getRelated(template: Template, limit = 6): Template[] {
  const pool = getAllTemplates().filter((t) => t.kind === template.kind);
  const frequency = new Map<string, number>();
  const candidates = pool.map((item) => {
    const tags = new Set(item.tags.map(tagKey));
    for (const tag of tags) frequency.set(tag, (frequency.get(tag) ?? 0) + 1);
    return { item, tags };
  });
  const sourceTags = new Set(template.tags.map(tagKey));
  return candidates
    .filter(({ item }) => item.slug !== template.slug)
    .map(({ item, tags }) => {
      let score = item.category === template.category ? 4 : 0;
      if (template.style && template.style === item.style) score += 3;
      for (const tag of tags) {
        if (sourceTags.has(tag)) score += Math.log2(pool.length / frequency.get(tag)!);
      }
      return { item, score, tie: tieBreak(template.slug, item.slug) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.tie - b.tie)
    .slice(0, limit)
    .map(({ item }) => item);
}

export function getTemplatesByKind(kind: Template['kind']): Template[] {
  return getAllTemplates().filter((t) => t.kind === kind);
}

/** 按浏览量降序；浏览量相同或无数据时回退到上新时间，保证排序稳定 */
export function byPopularity(templates: Template[]): Template[] {
  return [...templates].sort((a, b) => b.views - a.views || b.createdAt.localeCompare(a.createdAt));
}

/** 浏览量的简短展示：中文 ≥1 万用「x.x万」，英文 ≥1000 用「x.xk」 */
export function formatViews(views: number, locale: Locale): string {
  if (locale === 'zh' && views >= 10000) {
    return `${(views / 10000).toFixed(1).replace(/\.0$/, '')}万`;
  }
  if (locale !== 'zh' && views >= 1000) {
    return `${(views / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(views);
}

import type { Locale } from '../i18n';

export interface LocalizedTemplateFields {
  title: string;
  description: string;
  tags: string[];
  prompt: string;
  /** 该模板是否有完整英文翻译 */
  translated: boolean;
}

/** 按语言取模板文案：英文站优先 _en 字段，缺失时回退中文 */
export function displayOf(t: Template, locale: Locale): LocalizedTemplateFields {
  if (locale === 'zh') {
    return { title: t.title, description: t.description, tags: t.tags, prompt: t.prompt, translated: false };
  }
  return {
    title: t.title_en ?? t.title,
    description: t.description_en ?? t.description,
    tags: t.tags_en ?? t.tags,
    prompt: t.prompt_en ?? t.prompt,
    translated: Boolean(t.title_en && t.prompt_en),
  };
}
