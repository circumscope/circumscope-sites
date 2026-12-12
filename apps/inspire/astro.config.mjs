import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://circumscope.com',
  output: 'static',
  trailingSlash: 'always',
  vite: { server: { fs: { allow: ['../..'] } } },
});
