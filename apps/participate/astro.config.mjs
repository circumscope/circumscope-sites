import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://circumscope.org',
  output: 'static',
  trailingSlash: 'always',
  vite: { server: { fs: { allow: ['../..'] } } },
});
