export const s = {
  title: 'pt-2 text-3xl font-extrabold text-ink',
  body: 'text-base text-ink',
  message: (tone: 'error' | 'info') => `text-sm ${tone === 'error' ? 'text-danger' : 'text-muted'}`,
  actions: 'gap-2'
};
