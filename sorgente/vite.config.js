import { defineConfig } from 'vite';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const partialsDir = resolve(root, 'src/partials');

// Pagine del sito: ogni cartella contiene un index.html (URL puliti, es. /chi-sono/)
const pages = ['chi-sono', 'percorso', 'competenze', 'progetti', 'curriculum'];

/**
 * Plugin minimale per i "partial" HTML.
 * Scrivendo <!-- @include header --> in una pagina, viene inserito
 * il contenuto di src/partials/header.html.
 */
function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        return html.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) =>
          readFileSync(resolve(partialsDir, `${name}.html`), 'utf-8')
        );
      },
    },
    // Ricarica la pagina quando si modifica un partial durante lo sviluppo
    handleHotUpdate({ file, server }) {
      if (file.replace(/\\/g, '/').startsWith(partialsDir.replace(/\\/g, '/'))) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

/**
 * Pubblicazione su GitHub Pages (repository CLASSI-PALLOTTA/pcto-riccardo-bruno-pigini):
 * il sito è servito in una sottocartella, quindi tutti gli indirizzi iniziano con BASE.
 * Nell'HTML i link si scrivono normalmente ("/percorso/", "/images/…"): il plugin baseLinks()
 * aggiunge il prefisso in automatico. Per provare il sito alla radice: $env:BASE_PATH = "/"
 */
const BASE = (process.env.BASE_PATH || '/pcto-riccardo-bruno-pigini/').replace(/\/?$/, '/');
const SITE_ORIGIN = process.env.SITE_ORIGIN || 'https://classi-pallotta.github.io';

/** Indirizzo pubblico completo (anteprime social, link canonici, sitemap.xml). */
const siteUrl = (SITE_ORIGIN + BASE).replace(/\/+$/, '');

/** Toglie il prefisso BASE da un indirizzo ("/pcto-…/percorso/" → "/percorso/"). */
const stripBase = (url) => (url.startsWith(BASE) ? '/' + url.slice(BASE.length) : url === BASE.slice(0, -1) ? '/' : url);
const SITE_NAME = 'Riccardo Bruno Pigini — Portfolio scolastico';
const OG_IMAGE = { path: '/og-image.png', width: 1200, height: 630, alt: 'Riccardo Bruno Pigini — Portfolio scolastico di uno studente di Informatica' };
// Il testo letto dall'HTML può contenere entità (&amp;, &quot;…): Vite riesegue l'escape quando scrive i tag
const decodeEntities = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** Percorso pubblico della pagina (es. "/percorso/") ricavato dal nome del file HTML. */
function pagePath(filename) {
  const rel = filename.replace(/\\/g, '/').replace(root.replace(/\\/g, '/').replace(/\/$/, ''), '');
  return rel.replace(/index\.html$/, '').replace(/^\/?/, '/');
}

/**
 * Metadati per motori di ricerca e anteprime social, generati da <title> e meta description
 * di ogni pagina (così non vanno ripetuti a mano). Crea anche robots.txt e, con SITE_URL, sitemap.xml.
 */
function seo() {
  return {
    name: 'seo',
    transformIndexHtml(html, ctx) {
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? SITE_NAME;
      const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
      const path = pagePath(ctx.filename);
      const isErrorPage = /<meta name="robots" content="noindex/.test(html);
      const abs = (p) => siteUrl + p;

      const tags = [
        ['meta', { property: 'og:type', content: 'website' }],
        ['meta', { property: 'og:locale', content: 'it_IT' }],
        ['meta', { property: 'og:site_name', content: SITE_NAME }],
        ['meta', { property: 'og:title', content: title }],
        ['meta', { property: 'og:description', content: description }],
        ['meta', { property: 'og:image', content: abs(OG_IMAGE.path) }],
        ['meta', { property: 'og:image:width', content: String(OG_IMAGE.width) }],
        ['meta', { property: 'og:image:height', content: String(OG_IMAGE.height) }],
        ['meta', { property: 'og:image:alt', content: OG_IMAGE.alt }],
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ];
      if (!isErrorPage) {
        tags.push(['meta', { property: 'og:url', content: abs(path) }]);
        tags.push(['link', { rel: 'canonical', href: abs(path) }]);
      }
      return tags.map(([tag, attrs]) => ({
        tag,
        attrs: Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, decodeEntities(v)])),
        injectTo: 'head',
      }));
    },
    generateBundle() {
      const lines = ['User-agent: *', 'Allow: /', '', `Sitemap: ${siteUrl}/sitemap.xml`];
      const urls = ['/', ...pages.map((p) => `/${p}/`)]
        .map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`)
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: lines.join('\n') + '\n' });
    },
  };
}

/**
 * Aggiunge BASE ai link interni scritti con "/" iniziale (href, src, …), dopo le trasformazioni di Vite.
 * I file già gestiti da Vite (CSS, JS, immagini in <img>) hanno già il prefisso e vengono lasciati così.
 */
function baseLinks() {
  const attr = /(\s(?:href|src|poster|action)=")\/(?!\/)([^"]*)"/g;
  return {
    name: 'base-links',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        if (BASE === '/') return html;
        return html.replace(attr, (match, before, rest) =>
          ('/' + rest).startsWith(BASE) ? match : `${before}${BASE}${rest}"`
        );
      },
    },
  };
}

/**
 * Pagina 404: in sviluppo ("npm run dev") e in anteprima ("npm run preview") gli indirizzi
 * inesistenti mostrano 404.html, come farà l'hosting (Netlify, Cloudflare Pages, GitHub Pages…
 * usano automaticamente il file 404.html nella cartella principale).
 */
function notFoundPage() {
  const known = new Set(['/', ...pages.map((p) => `/${p}/`)]);
  const isPageRequest = (req) => req.method === 'GET' && (req.headers.accept || '').includes('text/html');
  // Percorso della pagina senza BASE e senza query (es. "/pcto-…/percorso/?x" → "/percorso/")
  const normalize = (url) => {
    const path = stripBase(decodeURIComponent(url.split(/[?#]/)[0]));
    return path.endsWith('/') ? path : path.replace(/\/index\.html$/, '/');
  };
  // "/percorso" → "/percorso/" (come fanno gli hosting, GitHub Pages compreso, per le cartelle)
  const addSlash = (req, res, next) => {
    const url = req.originalUrl || req.url;
    const [path, query = ''] = url.split('?');
    if (req.method === 'GET' && !path.endsWith('/') && known.has(stripBase(path) + '/')) {
      res.statusCode = 301;
      res.setHeader('Location', path + '/' + (query ? '?' + query : ''));
      return res.end();
    }
    next();
  };

  return {
    name: 'not-found-page',
    configureServer(server) {
      server.middlewares.use(addSlash);
      return () => {
        // Eseguito dopo i middleware di Vite: risponde solo alle pagine che non esistono
        server.middlewares.use(async (req, res, next) => {
          if (!isPageRequest(req)) return next();
          const path = normalize(req.originalUrl || req.url);
          if (known.has(path)) return next();
          const html = await server.transformIndexHtml('/404.html', readFileSync(resolve(root, '404.html'), 'utf-8'));
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        });
      };
    },
    configurePreviewServer(server) {
      const dist = resolve(root, server.config.build.outDir);
      const exists = (url) => {
        const file = resolve(dist, '.' + stripBase(decodeURIComponent(url.split(/[?#]/)[0])));
        if (!file.startsWith(dist)) return false;
        return existsSync(file) && (!statSync(file).isDirectory() || existsSync(resolve(file, 'index.html')));
      };
      server.middlewares.use(addSlash);
      return () => {
        // Eseguito dopo i file statici: arriva qui solo ciò che non esiste in dist/
        server.middlewares.use((req, res, next) => {
          if (!isPageRequest(req) || exists(req.originalUrl || req.url)) return next();
          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(readFileSync(resolve(dist, '404.html')));
        });
      };
    },
  };
}

export default defineConfig({
  // Sito multipagina: gli indirizzi inesistenti non devono mostrare la Home ma la pagina 404
  appType: 'mpa',
  base: BASE,
  plugins: [htmlPartials(), seo(), baseLinks(), notFoundPage()],
  build: {
    // Codice pubblicato leggibile (HTML5, CSS e JavaScript non compressi), come nel template del professore
    minify: false,
    cssMinify: false,
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        404: resolve(root, '404.html'),
        ...Object.fromEntries(pages.map((p) => [p, resolve(root, p, 'index.html')])),
      },
      // Struttura del sito pubblicato uguale al template del repository: css/ per gli stili, src/ per JavaScript
      output: {
        entryFileNames: 'src/[name].js',
        // main.js è condiviso da tutte le pagine: Vite lo tratta come "chunk" comune
        chunkFileNames: (chunk) => (chunk.name === 'main' ? 'src/app.js' : 'src/[name].js'),
        assetFileNames: (asset) => {
          const name = asset.names?.[0] ?? asset.name ?? '';
          if (name.endsWith('.css')) return 'css/style.css';
          if (/\.woff2?$/.test(name)) return 'fonts/[name]-[hash][extname]';
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
