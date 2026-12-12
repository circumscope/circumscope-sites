import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://circumscope.app',
  output: 'static',
  trailingSlash: 'always',
  vite: { server: { fs: { allow: ['../..'] } } },
});
