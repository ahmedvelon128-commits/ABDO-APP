import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function resolveBasePath(): string {
  const raw = process.env.VITE_BASE_PATH?.trim();
  if (!raw) return '/ABDO-APP/';
  if (raw === './') return './';
  const cleaned = raw.replace(/^\/+|\/+$/g, '');
  return cleaned ? `/${cleaned}/` : '/';
}

function createGitHubPages404Html(configuredBase: string): string {
  const explicitBase =
    configuredBase && configuredBase !== './'
      ? configuredBase.replace(/\/+$/, '')
      : '/ABDO-APP';

  return `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>منصة المذاكرة الجامعية الشاملة | جاري التحويل...</title>
    <script>
      (function () {
        var knownRoutes = { admin: 1, control: 1, subject: 1 };
        var loc = window.location;
        var explicitBase = ${JSON.stringify(explicitBase)};
        var segments = loc.pathname.split('/').filter(Boolean);
        var repoBase = explicitBase;
        var routeSegments = segments.slice();

        if (explicitBase) {
          var baseSegs = explicitBase.split('/').filter(Boolean);
          if (
            baseSegs.length > 0 &&
            segments.length >= baseSegs.length &&
            segments[0].toLowerCase() === baseSegs[0].toLowerCase()
          ) {
            routeSegments = segments.slice(baseSegs.length);
          }
        } else if (
          loc.hostname.toLowerCase().endsWith('.github.io') &&
          segments.length > 0 &&
          !knownRoutes[segments[0].toLowerCase()]
        ) {
          repoBase = '/' + segments[0];
          routeSegments = segments.slice(1);
        }

        var routePath = routeSegments.join('/');
        var target =
          loc.origin +
          repoBase +
          '/' +
          (loc.search || '') +
          (routePath ? '#/' + routePath : loc.hash || '');

        if (target !== loc.href) {
          loc.replace(target);
        }
      })();
    </script>
  </head>
  <body style="font-family:system-ui,sans-serif;text-align:center;padding:48px;color:#0f172a">
    <p>جاري تحميل منصة المذاكرة الجامعية الشاملة...</p>
  </body>
</html>
`;
}

function githubPagesFallbackPlugin(configuredBase: string) {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, 'dist');
      const notFoundHtml = path.join(distDir, '404.html');
      const noJekyllFile = path.join(distDir, '.nojekyll');
      if (fs.existsSync(distDir)) {
        fs.writeFileSync(notFoundHtml, createGitHubPages404Html(configuredBase), 'utf8');
        if (!fs.existsSync(noJekyllFile)) {
          fs.writeFileSync(noJekyllFile, '');
        }
      }
    },
  };
}

export default defineConfig(({ command }) => {
  const base = command === 'build' ? resolveBasePath() : '/';
  const assetPrefix = base === './' ? './' : base;

  return {
    base,
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      chunkSizeWarningLimit: 1500,
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: [
          'icon.svg',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: {
          id: assetPrefix,
          name: 'منصة المذاكرة الجامعية الشاملة',
          short_name: 'منصة المذاكرة',
          description:
            'منصة مذاكرة جامعية تفاعلية متكاملة للشرح والترجمة والنطق الصوتي للمقررات الدراسية.',
          lang: 'ar',
          dir: 'rtl',
          theme_color: '#1d4ed8',
          background_color: '#f8fafc',
          display: 'standalone',
          orientation: 'any',
          start_url: assetPrefix,
          scope: assetPrefix,
          icons: [
            {
              src: `${assetPrefix}pwa-192x192.png`,
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${assetPrefix}pwa-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: `${assetPrefix}pwa-maskable-512x512.png`,
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          globIgnores: ['**/404.html'],
          navigateFallback: 'index.html',
          navigateFallbackDenylist: [
            /^\/api\//,
            /^\/healthz$/,
            /^\/__/,
            /^\/oauth/,
            /\/[^/]+\.[^/]+$/,
          ],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
            {
              urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'gstatic-fonts-cache',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365,
                },
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
      githubPagesFallbackPlugin(base),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
