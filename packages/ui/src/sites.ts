export const sites = {
  inspire: { label: 'Inspire', domain: 'circumscope.com' },
  observe: { label: 'Observe', domain: 'circumscope.app' },
  participate: { label: 'Participate', domain: 'circumscope.org' },
  engineer: { label: 'Engineer', domain: 'circumscope.dev' },
} as const;
export type Site = keyof typeof sites;
