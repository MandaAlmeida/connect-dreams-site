import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Google Analytics 4 e Search Console, ligados só quando as variáveis existem
 * (na Vercel: Settings > Environment Variables). Sem elas, nada é injetado.
 *   VITE_GA_ID              ex.: G-XXXXXXXXXX
 *   VITE_GSC_VERIFICATION   o valor "content" da meta tag que o Search Console mostra
 * As tags entram no HTML gerado (não via JavaScript), para o Google conseguir ler a verificação.
 */
function googleTags(env: Record<string, string>): Plugin {
  const ga = (env.VITE_GA_ID || '').trim();
  const gsc = (env.VITE_GSC_VERIFICATION || '').trim();
  const safe = (v: string) => /^[\w-]+$/.test(v);
  return {
    name: 'google-tags',
    transformIndexHtml() {
      const tags = [];
      if (gsc && safe(gsc)) {
        tags.push({ tag: 'meta', attrs: { name: 'google-site-verification', content: gsc }, injectTo: 'head' as const });
      }
      if (ga && safe(ga)) {
        tags.push(
          { tag: 'script', attrs: { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${ga}` }, injectTo: 'head' as const },
          {
            tag: 'script',
            children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${ga}');`,
            injectTo: 'head' as const,
          },
        );
      }
      return tags;
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), googleTags(loadEnv(mode, '.', 'VITE_'))],
  // Relative base so the build works from any folder or subpath (GitHub Pages, S3, etc.).
  base: './',
  build: {
    rollupOptions: {
      // Site principal + página de demonstrações por segmento (/demo/?s=barbearia).
      input: { main: 'index.html', demo: 'demo/index.html' },
    },
  },
}));
