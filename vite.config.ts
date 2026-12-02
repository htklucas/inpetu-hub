import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { ROTAS_SEO } from './src/config/seo';

const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * SEO no build:
 *  - troca __SITE_URL__ e __GSC_CODE__ no index.html (a meta do Search Console só sai se houver código);
 *  - gera um HTML estático por rota legal (/privacidade, /termos, /cancelamento) com título, descrição, canonical
 *    e Open Graph próprios: o WhatsApp e o Facebook não executam JavaScript, então precisam disso;
 *  - gera robots.txt e sitemap.xml (o sitemap exige endereço absoluto: sem site conhecido, é omitido).
 */
function seoPlugin(site: string, gsc: string): Plugin {
  let outDir = 'dist';
  return {
    name: 'inpetu-seo',
    configResolved: (cfg) => {
      outDir = path.resolve(cfg.root, cfg.build.outDir);
    },
    transformIndexHtml(html) {
      let h = html.replaceAll('__SITE_URL__', site).replaceAll('__GSC_CODE__', esc(gsc));
      if (!gsc) h = h.replace(/[ \t]*<meta name="google-site-verification"[^>]*>\r?\n?/, '');
      return h;
    },
    closeBundle() {
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const base = fs.readFileSync(indexPath, 'utf8');
      const trocar = (html: string, re: RegExp, novo: string) => html.replace(re, () => novo);
      for (const rota of ROTAS_SEO) {
        const url = `${site}${rota.caminho}`;
        let h = base;
        h = trocar(h, /<title>[\s\S]*?<\/title>/, `<title>${esc(rota.titulo)}</title>`);
        h = trocar(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(rota.descricao)}" />`);
        h = trocar(h, /<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${esc(url)}" />`);
        h = trocar(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${esc(url)}" />`);
        h = trocar(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(rota.titulo)}" />`);
        h = trocar(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(rota.descricao)}" />`);
        h = trocar(h, /<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${esc(rota.titulo)}" />`);
        h = trocar(h, /<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${esc(rota.descricao)}" />`);
        const pasta = path.join(outDir, rota.caminho);
        fs.mkdirSync(pasta, { recursive: true });
        fs.writeFileSync(path.join(pasta, 'index.html'), h);
      }
      fs.writeFileSync(path.join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
      if (site) {
        const hoje = new Date().toISOString().slice(0, 10);
        const urls = ['/', ...ROTAS_SEO.map((r) => r.caminho)];
        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${esc(site + u)}</loc><lastmod>${hoje}</lastmod></url>`)
          .join('\n')}\n</urlset>\n`;
        fs.writeFileSync(path.join(outDir, 'sitemap.xml'), xml);
      } else {
        console.warn('\n[inpetu-seo] Sem VITE_SITE_URL nem URL do Netlify: sitemap.xml e URLs absolutas (canonical, og:image) foram omitidos.\n');
      }
    },
  };
}

// A saída vai para dist/, o diretório de publicação configurado no netlify.toml.
export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), 'VITE_'), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('VITE_'))) };
  // Endereço público do site. Ordem: VITE_SITE_URL (você define) → URL (o Netlify define no build) → vazio.
  const site = (env.VITE_SITE_URL ?? process.env.URL ?? '').trim().replace(/\/+$/, '');
  const gsc = (env.VITE_GSC_VERIFICATION_CODE ?? '').trim();
  return {
    plugins: [react(), tailwindcss(), seoPlugin(site, gsc)],
    build: {
      outDir: 'dist',
      sourcemap: false,
      // Todos os navegadores-alvo já têm <link rel="modulepreload">: dispensa o polyfill injetado no pacote principal.
      modulePreload: { polyfill: false },
      // React em arquivo próprio: muda raramente, então fica em cache entre um deploy e outro.
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'react';
          },
        },
      },
    },
  };
});
