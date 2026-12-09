#!/usr/bin/env node

const SITE_HOST = 'ez2listen.com';
const SITE_BASE_URL = `https://${SITE_HOST}`;
const INDEXNOW_ENDPOINT = process.env.INDEXNOW_ENDPOINT?.trim() || 'https://api.indexnow.org/indexnow';

const LOCALES = ['en', 'ro', 'es', 'de'];
const PAGE_PATHS = ['', '/download', '/privacy'];

function buildCanonicalUrls() {
  const urls = [];
  for (const pagePath of PAGE_PATHS) {
    urls.push(pagePath === '' ? `${SITE_BASE_URL}/` : `${SITE_BASE_URL}${pagePath}`);
    for (const locale of LOCALES) {
      if (locale === 'en') continue;
      urls.push(`${SITE_BASE_URL}/${locale}${pagePath}`);
    }
  }
  urls.push(`${SITE_BASE_URL}/llms.txt`);
  urls.push(`${SITE_BASE_URL}/llms-full.txt`);
  return urls;
}

async function main() {
  const isDryRun = process.argv.includes('--dry-run');
  const key = process.env.INDEXNOW_KEY?.trim();
  const urlList = buildCanonicalUrls();

  if (isDryRun) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          endpoint: INDEXNOW_ENDPOINT,
          host: SITE_HOST,
          keyLocation: `${SITE_BASE_URL}/indexnow-key.txt`,
          keyConfigured: Boolean(key),
          urlList,
        },
        null,
        2,
      ),
    );
    return;
  }

  if (!key) {
    console.error('Error: INDEXNOW_KEY environment variable is not set.');
    process.exit(1);
  }

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify({
      host: SITE_HOST,
      key,
      keyLocation: `${SITE_BASE_URL}/indexnow-key.txt`,
      urlList,
    }),
  });

  if (!response.ok) {
    console.error(`IndexNow submission failed with HTTP ${response.status}`);
    process.exit(1);
  }

  console.log(`IndexNow submitted ${urlList.length} canonical URLs (HTTP ${response.status}).`);
}

main().catch((error) => {
  console.error('IndexNow submission error:', error instanceof Error ? error.message : String(error));
  process.exit(1);
});
