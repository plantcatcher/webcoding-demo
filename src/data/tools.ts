import { z } from 'astro:schema';
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

const text = z.string().trim().min(1);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const translation = z.object({
  name: text,
  title: text,
  description: text,
  keywords: z.array(text).default([]),
  steps: z.array(text).min(1),
  faq: z.array(z.object({ question: text, answer: text })).min(1),
});
const schema = z.object({
  status: z.literal('published'),
  category: z.object({ id: slug, zh: text, en: text }),
  zh: translation,
  en: translation,
  templates: z.array(slug).default([]),
  related: z.array(slug).default([]),
});
export type Tool = z.infer<typeof schema> & { slug: string };

const metadata = import.meta.glob<{ status?: string }>('../tools/*/meta.json', {
  eager: true, import: 'default',
});
const components = import.meta.glob<{ default: AstroComponentFactory }>('../tools/*/Tool.astro');
const componentPath = (id: string) => `../tools/${id}/Tool.astro`;

export const tools: Tool[] = [];
for (const [path, raw] of Object.entries(metadata)) {
  if (raw?.status !== 'published') continue;
  const id = path.split('/').at(-2)!;
  const result = schema.safeParse(raw);
  if (!slug.safeParse(id).success || !result.success || !components[componentPath(id)]) {
    console.warn(`[tools] Skipping ${path}`, result.error?.issues ?? 'Check directory name and Tool.astro');
    continue;
  }
  tools.push({ ...result.data, slug: id });
}

export async function loadTool(tool: Tool) {
  return (await components[componentPath(tool.slug)]()).default;
}

export function relatedTools(tool: Tool) {
  const selected = tool.related.map(id => tools.find(t => t.slug === id));
  const sameCategory = tools.filter(t => t.category.id === tool.category.id);
  return [...new Set([...selected, ...sameCategory])]
    .filter((t): t is Tool => !!t && t.slug !== tool.slug).slice(0, 6);
}
