export function pushToolEvent(payload: Record<string, unknown>) {
  const client = window as Window & { dataLayer?: unknown[] };
  (client.dataLayer ??= []).push(payload);
}

/** Call only after successful operations. Never pass user content. */
export function trackTool(event: 'tool_use' | 'tool_export', action: string) {
  const root = document.querySelector<HTMLElement>('[data-tool]');
  if (!root) return;
  pushToolEvent({ event, action, tool_slug: root.dataset.tool, locale: root.dataset.locale });
}
