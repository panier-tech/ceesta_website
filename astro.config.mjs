import { defineConfig } from 'astro/config';
import { remarkVideo } from './src/lib/remark-video.mjs';

export default defineConfig({
  site: 'https://ceesta.net',
  trailingSlash: 'always',

  markdown: {
    remarkPlugins: [remarkVideo],
  },
});
