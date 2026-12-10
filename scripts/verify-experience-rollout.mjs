#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const ROLLOUT_MD_PATH = path.join(ROOT, 'docs', 'EXPERIENCE_ROLLOUT.md');
const SITEMAP_PATH = path.join(ROOT, 'apps', 'web', 'src', 'app', 'sitemap.ts');
const LLMS_TXT_PATH = path.join(ROOT, 'apps', 'web', 'src', 'app', 'llms.txt', 'route.ts');
const LLMS_FULL_PATH = path.join(ROOT, 'apps', 'web', 'src', 'app', 'llms-full.txt', 'route.ts');

const COMMAND_TIMEOUT_MS = 240_000;

const FORBIDDEN_ADDRESS_REGEX = /\b(Str\.|Strada|Sector|Bulevard|Bd\.|Bl\.|Sc\.|Ap\.)\b/i;
const FORBIDDEN_PRICE_POINTS_REGEX =
  /(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b|\bPoint Packs\b)/i;
const FORBIDDEN_LEGACY_BRAND_REGEX = /\b(youradio|you\.radio|uber\.radio)\b/i;
const FORBIDDEN_TS_ANY_REGEX = /:\s*any\b|\bas\s+any\b|@ts-ignore\b/;

function parseArgs(argv) {
  const opts = {
    status: false,
    json: false,
    verifyFull: false,
    nextPrompt: false,
    feature: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--status') opts.status = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--verify-full') opts.verifyFull = true;
    else if (arg === '--next-prompt') opts.nextPrompt = true;
    else if (arg === '--feature' && argv[i + 1]) {
      opts.feature = argv[i + 1].trim();
      i += 1;
    }
  }
  return opts;
}

function hasUtf8Bom(filePath) {
  const buf = fs.readFileSync(filePath);
  return buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
}

function parseFeatureQueue() {
  if (!fs.existsSync(ROLLOUT_MD_PATH)) {
    throw new Error(`Missing rollout specification: ${ROLLOUT_MD_PATH}`);
  }
  const md = fs.readFileSync(ROLLOUT_MD_PATH, 'utf8');
  const queue = [];
  const rowRegex =
    /^\|\s*(\d+)\s*\|\s*`([a-z0-9-]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|$/gm;
  for (const match of md.matchAll(rowRegex)) {
    queue.push({
      order: Number(match[1]),
      slug: match[2],
      title: match[3],
      builderModel: match[4],
      verifierModel: match[5],
      markerPath: match[6],
      testPath: match[7],
      seoRoute: match[8],
    });
  }
  if (queue.length !== 15) {
    throw new Error(
      `Expected 15 features in docs/EXPERIENCE_ROLLOUT.md table, found ${queue.length}.`,
    );
  }
  return queue.sort((a, b) => a.order - b.order);
}

function getGitCommittedSubjects() {
  const res = spawnSync('git log -n 200 --format=%s', {
    cwd: ROOT,
    shell: true,
    encoding: 'utf8',
    timeout: 15_000,
  });
  if (res.status !== 0 || typeof res.stdout !== 'string') {
    return [];
  }
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function getDirtyWorkingTreeFiles() {
  const res = spawnSync('git status --porcelain', {
    cwd: ROOT,
    shell: true,
    encoding: 'utf8',
    timeout: 15_000,
  });
  if (res.status !== 0 || typeof res.stdout !== 'string') {
    return [];
  }
  return res.stdout
    .split(/\r?\n/)
    .map((line) => line.trimEnd())
    .filter(Boolean)
    .map((line) => line.slice(3).trim());
}

function getStatusReport() {
  const queue = parseFeatureQueue();
  const subjects = getGitCommittedSubjects();
  const dirtyWorkingTreeFiles = getDirtyWorkingTreeFiles();

  const features = queue.map((item) => {
    const markerAbs = path.join(ROOT, item.markerPath);
    const testAbs = path.join(ROOT, item.testPath);
    const markerExists = fs.existsSync(markerAbs);
    const testExists = fs.existsSync(testAbs);
    const commitTag = `[${item.slug}]`;
    const committedOnGit = subjects.some((s) => s.includes(commitTag));

    let state = 'pending';
    if (markerExists && testExists && committedOnGit) {
      state = 'done';
    } else if (markerExists || testExists) {
      state = 'uncommitted';
    }

    return {
      ...item,
      markerExists,
      testExists,
      committedOnGit,
      state,
    };
  });

  const completed = features.filter((f) => f.state === 'done');
  const nextFeature = features.find((f) => f.state !== 'done') ?? null;

  return {
    totalCount: features.length,
    completedCount: completed.length,
    allComplete: nextFeature === null,
    nextFeature,
    completedSlugs: completed.map((f) => f.slug),
    pendingSlugs: features.filter((f) => f.state !== 'done').map((f) => f.slug),
    dirtyWorkingTreeFiles,
    features,
  };
}

function checkFileQuality(absPath, relPath, errors, { checkTsAny = false } = {}) {
  if (!fs.existsSync(absPath)) {
    errors.push(`Missing required file: ${relPath}`);
    return;
  }
  if (hasUtf8Bom(absPath)) {
    errors.push(`File has UTF-8 BOM (must be UTF-8 without BOM): ${relPath}`);
  }
  const content = fs.readFileSync(absPath, 'utf8');
  if (checkTsAny && FORBIDDEN_TS_ANY_REGEX.test(content)) {
    errors.push(`Forbidden TypeScript any / @ts-ignore found in ${relPath}`);
  }
  if (FORBIDDEN_ADDRESS_REGEX.test(content)) {
    errors.push(`Forbidden address pattern matched in ${relPath}`);
  }
  if (FORBIDDEN_PRICE_POINTS_REGEX.test(content)) {
    errors.push(`Forbidden price/EUR/Points pattern matched in ${relPath}`);
  }
  if (FORBIDDEN_LEGACY_BRAND_REGEX.test(content)) {
    errors.push(`Forbidden legacy brand pattern matched in ${relPath}`);
  }
}

function verifyFeatureStatic(slug) {
  const queue = parseFeatureQueue();
  const spec = queue.find((item) => item.slug === slug);
  if (!spec) {
    return {
      ok: false,
      slug,
      errors: [`Unknown feature slug "${slug}" in docs/EXPERIENCE_ROLLOUT.md.`],
    };
  }

  const errors = [];
  const markerAbs = path.join(ROOT, spec.markerPath);
  const testAbs = path.join(ROOT, spec.testPath);

  checkFileQuality(markerAbs, spec.markerPath, errors, { checkTsAny: true });
  checkFileQuality(testAbs, spec.testPath, errors, { checkTsAny: true });

  if (spec.seoRoute !== '-') {
    const cleanRoute = spec.seoRoute.replace(/^\/+/, '');
    const pageRel = path.posix.join('apps/web/src/app', cleanRoute, 'page.tsx');
    const pageAbs = path.join(ROOT, pageRel);
    checkFileQuality(pageAbs, pageRel, errors, { checkTsAny: true });

    for (const [label, fileAbs] of [
      ['apps/web/src/app/sitemap.ts', SITEMAP_PATH],
      ['apps/web/src/app/llms.txt/route.ts', LLMS_TXT_PATH],
      ['apps/web/src/app/llms-full.txt/route.ts', LLMS_FULL_PATH],
    ]) {
      if (!fs.existsSync(fileAbs)) {
        errors.push(`Missing SEO/GEO index file: ${label}`);
      } else {
        const text = fs.readFileSync(fileAbs, 'utf8');
        if (!text.includes(spec.seoRoute)) {
          errors.push(`${label} does not reference required seoRoute "${spec.seoRoute}".`);
        }
      }
    }
  }

  return {
    ok: errors.length === 0,
    slug: spec.slug,
    order: spec.order,
    title: spec.title,
    markerPath: spec.markerPath,
    testPath: spec.testPath,
    seoRoute: spec.seoRoute,
    errors,
  };
}

function runTimedCommand(cmd, cwd = ROOT) {
  const res = spawnSync(cmd, {
    cwd,
    shell: true,
    stdio: 'inherit',
    timeout: COMMAND_TIMEOUT_MS,
  });
  if (res.error) {
    throw new Error(`Command error (${cmd}): ${res.error.message}`);
  }
  if (res.signal) {
    throw new Error(`Command terminated by signal ${res.signal} (timeout ${COMMAND_TIMEOUT_MS}ms): ${cmd}`);
  }
  if (res.status !== 0) {
    throw new Error(`Command failed (exit ${res.status}): ${cmd}`);
  }
}

function runFullVerification(spec) {
  runTimedCommand('npm run typecheck');

  if (spec.testPath.startsWith('packages/core/')) {
    const rel = spec.testPath.slice('packages/core/'.length);
    runTimedCommand(`npm test --workspace=packages/core -- ${rel}`);
  } else if (spec.testPath.startsWith('apps/web/')) {
    const rel = spec.testPath.slice('apps/web/'.length);
    runTimedCommand(`npm test --workspace=apps/web -- ${rel}`);
  }

  runTimedCommand('npm test --workspace=packages/core');
  runTimedCommand('npm test --workspace=apps/web -- tests/i18n.test.ts tests/seo-aeo-analytics.test.ts');
  runTimedCommand('npm run build:web');
}

function buildNextPrompt(status) {
  if (status.allComplete || !status.nextFeature) {
    return 'ALL_COMPLETE';
  }
  const f = status.nextFeature;
  const seoLine =
    f.seoRoute !== '-'
      ? `Create and register SEO/AEO/GEO route ${f.seoRoute} (apps/web/src/app${f.seoRoute}/page.tsx, sitemap.ts, llms.txt, llms-full.txt, json-ld.ts).`
      : `Update apps/web/src/app/llms.txt/route.ts and llms-full.txt/route.ts if this feature adds a user-facing capability or deep-link parameter.`;

  return [
    '/goal /swarm',
    '',
    `You are implementing EZ2Listen Experience Feature #${f.order}/15: "${f.title}" ([${f.slug}]) in c:\\Users\\Wilhelm\\Documents\\Antigravity\\EZ2Listen.`,
    '',
    'Start by reading docs/EXPERIENCE_ROLLOUT.md (especially Sections 3, 4, 5, and 6) and running:',
    '  node scripts/verify-experience-rollout.mjs --status --json',
    '',
    'Strict execution rules:',
    `1. Spawn a 3-worker swarm: builder-${f.slug} (model: "${f.builderModel}"), verifier-${f.slug} (model: "${f.verifierModel}"), and monitor (using the swarm_monitor skill, */3 * * * *).`,
    `2. Also run a 10-minute daemon watchdog cron (schedule with IsDaemon: true) so the rollout never stalls if any turn or handoff pauses.`,
    `3. Implement "${f.title}" cleanly with zero \`any\`, UTF-8 without BOM, mobile-first layout (zero 375px horizontal overflow, >=44px touch targets, safe-area padding, light & dark glass parity), and full AEO/GEO/SEO quality. ${seoLine}`,
    `4. Marker artifact: ${f.markerPath} | Unit tests: ${f.testPath}. Do NOT modify or stage pre-existing unrelated dirty files in the working tree.`,
    `5. Have verifier-${f.slug} independently run: node scripts/verify-experience-rollout.mjs --feature ${f.slug} --verify-full`,
    `6. Stage ONLY files touched by ${f.slug}, commit with "feat(experience): <imperative summary> [${f.slug}]", and push to origin main.`,
    '7. Follow Step 5 of docs/EXPERIENCE_ROLLOUT.md to spawn the next zero-context conversation (or finalize with <!-- GOAL_COMPLETE --> if this was #15).',
  ].join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.nextPrompt) {
    const status = getStatusReport();
    console.log(buildNextPrompt(status));
    process.exit(0);
  }

  if (opts.status || !opts.feature) {
    const status = getStatusReport();
    if (opts.json) {
      console.log(JSON.stringify(status, null, 2));
    } else {
      console.log(
        `EZ2Listen Experience Rollout: ${status.completedCount}/${status.totalCount} features complete`,
      );
      console.log(
        status.allComplete
          ? 'STATUS: ALL 15 EXPERIENCE FEATURES COMPLETE!'
          : `NEXT: #${status.nextFeature.order} ${status.nextFeature.slug} (${status.nextFeature.title})`,
      );
      if (status.dirtyWorkingTreeFiles.length > 0) {
        console.log(
          `Pre-existing dirty files (ignored): ${status.dirtyWorkingTreeFiles.length}`,
        );
      }
    }
    if (!opts.feature) {
      process.exit(0);
    }
  }

  const report = verifyFeatureStatic(opts.feature);
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) {
    process.exit(1);
  }

  if (opts.verifyFull) {
    runFullVerification(report);
  }
}

main();
