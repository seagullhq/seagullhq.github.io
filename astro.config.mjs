// @ts-check
import { defineConfig } from 'astro/config';
import Icons from 'unplugin-icons/vite';

// https://astro.build/config
export default defineConfig({
	site: 'https://seagullhq.github.io',
	// Keep the stylesheet as its own file; Astro would otherwise put a small one inside the page.
	build: { inlineStylesheets: 'never' },
	vite: { plugins: [Icons({ compiler: 'astro' })] },
});
