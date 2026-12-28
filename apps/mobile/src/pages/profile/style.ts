export const s = {
  title: 'pt-2 text-3xl font-extrabold text-ink',
  panel: 'gap-3 rounded-3xl bg-card p-5',
  panelTitle: 'text-lg font-bold text-ink',
  name: 'text-base font-semibold text-ink',
  meta: 'text-sm text-muted',
  chips: 'flex-row flex-wrap gap-2',
  chip: (active: boolean) =>
    `rounded-full px-4 py-2 ${active ? 'bg-primary' : 'bg-surface-strong'}`,
  chipText: (active: boolean) => `font-semibold ${active ? 'text-on-primary' : 'text-ink'}`,
  notice: 'gap-2 rounded-2xl bg-warning-bg p-4',
  noticeText: 'text-sm text-warning-ink'
};
