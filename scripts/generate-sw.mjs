import { generateSW } from 'workbox-build';

async function buildServiceWorker() {
  const { count, size, warnings } = await generateSW({
    globDirectory: 'out',
    globPatterns: [
      '**/*.{js,css,html,ico,png,svg,json,woff,woff2,txt,webmanifest}',
    ],
    swDest: 'out/sw.js',
    skipWaiting: true,
    clientsClaim: true,
    cleanupOutdatedCaches: true,
    maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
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
            maxEntries: 20,
            maxAgeSeconds: 60 * 60 * 24 * 365,
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
    ],
  });

  for (const warning of warnings) {
    console.warn(`[sw] ${warning}`);
  }

  console.log(
    `Generated out/sw.js precaching ${count} files (${(size / 1024).toFixed(1)} KiB).`
  );
}

buildServiceWorker().catch((err) => {
  console.error('Failed to generate service worker:', err);
  process.exit(1);
});
