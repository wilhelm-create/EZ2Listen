#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');

const ROOT = path.resolve(import.meta.dirname, '..');
const I18N_DIR = path.join(ROOT, 'apps', 'web', 'src', 'lib', 'i18n');
const MESSAGES_DIR = path.join(I18N_DIR, 'messages');
const ROLLOUT_MD_PATH = path.join(I18N_DIR, 'ROLLOUT.md');
const LOCALES_TS_PATH = path.join(I18N_DIR, 'locales.ts');
const INDEX_TS_PATH = path.join(MESSAGES_DIR, 'index.ts');
const METADATA_TS_PATH = path.join(I18N_DIR, 'metadata.ts');
const EMBED_WIDGET_PATH = path.join(
  ROOT,
  'apps',
  'web',
  'src',
  'components',
  'EmbedPlayerWidget.tsx',
);

const FORBIDDEN_ADDRESS_REGEX = /\b(Str\.|Strada|Sector|Bulevard|Bd\.|Bl\.|Sc\.|Ap\.)\b/i;
const FORBIDDEN_PRICE_POINTS_REGEX =
  /(€\s*\d|\d+\s*€|\bEUR\b|\bPoints\b|\bPuncte\b|\bPoint Packs\b)/i;
const FORBIDDEN_YOURADIO_REGEX = /\b(youradio|you\.radio|uber\.radio)\b/i;
const ROMANIAN_CEDILLA_REGEX = /[\u015f\u0163\u015e\u0162]/;

const STRICT_NEVER_TRANSLATE_TOKENS = [
  'EZ2Stay',
  'ez2listen.com',
  'ez2stay.com',
  'wilhelm-create/EZ2Listen',
  'ECHIPA DE TOCILARI S.R.L.',
  '47591744',
  'J40/2298/2023',
  'contact@ez2listen.com',
  'Apache-2.0',
  'APACHE-2.0',
  'CUI',
  'Reg. Com.',
  'EZ2Listen.exe',
  'SHA256SUMS.txt',
  '127.0.0.1',
  'localStorage',
  'HttpOnly',
  'openid email profile',
  'drive.appdata',
  'appDataFolder',
  'ez2listen-profile-v1.json',
  'now-playing.txt',
  'preset=lobby-safe',
  '/embed',
  'Ctrl+Alt+L',
  'Web Audio API',
  'MediaSession',
  'BiquadFilter',
];

const ADVISORY_NEVER_TRANSLATE_TOKENS = ['EZ2Listen', 'StreamProxy'];

function parseArgs(argv) {
  const opts = {
    status: false,
    json: false,
    verifyFull: false,
    locale: null,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--status') opts.status = true;
    else if (arg === '--json') opts.json = true;
    else if (arg === '--verify-full') opts.verifyFull = true;
    else if (arg === '--locale' && argv[i + 1]) {
      opts.locale = argv[i + 1].trim();
      i += 1;
    }
  }
  return opts;
}

function hasUtf8Bom(filePath) {
  const buf = fs.readFileSync(filePath);
  return buf.length >= 3 && buf[0] === 0xef && buf[1] === 0xbb && buf[2] === 0xbf;
}

function evalTsCjsModule(filePath, customRequire = () => ({})) {
  const source = fs.readFileSync(filePath, 'utf8');
  const transpiled = ts.transpileModule(source, {
    fileName: filePath,
    reportDiagnostics: true,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  if (transpiled.diagnostics?.length) {
    const msg = transpiled.diagnostics
      .map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'))
      .join('\n');
    throw new Error(`TypeScript transpile diagnostics in ${filePath}:\n${msg}`);
  }
  const mod = { exports: {} };
  const fn = new Function(
    'exports',
    'require',
    'module',
    '__filename',
    '__dirname',
    transpiled.outputText,
  );
  fn(mod.exports, customRequire, mod, filePath, path.dirname(filePath));
  return mod.exports;
}

function parseRolloutQueue() {
  const md = fs.readFileSync(ROLLOUT_MD_PATH, 'utf8');
  const queue = [];
  const rowRegex =
    /^\|\s*(\d+)\s*\|\s*`([a-z]{2})`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*(.+?)\s*\|$/gm;
  for (const match of md.matchAll(rowRegex)) {
    queue.push({
      order: Number(match[1]),
      code: match[2],
      nativeName: match[3],
      shortLabel: match[4],
      intlTag: match[5],
      ogLocale: match[6],
      register: match[7],
    });
  }
  return queue;
}

function getObjectLiteralKeysFromVariable(filePath, variableName) {
  const source = fs.readFileSync(filePath, 'utf8');
  const sf = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true);
  const keys = new Set();

  function visit(node) {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === variableName &&
      node.initializer &&
      ts.isObjectLiteralExpression(node.initializer)
    ) {
      for (const prop of node.initializer.properties) {
        if (ts.isPropertyAssignment(prop) || ts.isShorthandPropertyAssignment(prop)) {
          const nameNode = prop.name;
          if (ts.isIdentifier(nameNode) || ts.isStringLiteral(nameNode)) {
            keys.add(nameNode.text);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(sf);
  return keys;
}

function collectLeafEntries(value, prefix = '') {
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const entries = [];
    for (const [key, child] of Object.entries(value)) {
      const nextPrefix = prefix ? `${prefix}.${key}` : key;
      entries.push(...collectLeafEntries(child, nextPrefix));
    }
    return entries;
  }
  return [{ path: prefix, value }];
}

function extractPlaceholders(template) {
  const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? [];
  return [...matches].sort();
}

function computeTranslationDiffRatio(enSection, locSection) {
  const enLeaves = collectLeafEntries(enSection);
  const locMap = new Map(collectLeafEntries(locSection).map((item) => [item.path, item.value]));
  let total = 0;
  let different = 0;
  for (const item of enLeaves) {
    if (typeof item.value !== 'string') continue;
    total += 1;
    if (locMap.get(item.path) !== item.value) {
      different += 1;
    }
  }
  return { total, different, ratio: total > 0 ? different / total : 0 };
}

function getStatusReport() {
  const queue = parseRolloutQueue();
  const localesMod = evalTsCjsModule(LOCALES_TS_PATH);
  const activeLocales = [...(localesMod.LOCALES ?? [])];
  const allTargetLocales = [...(localesMod.ALL_TARGET_LOCALES ?? [])];
  const dictKeys = getObjectLiteralKeysFromVariable(INDEX_TS_PATH, 'DICTIONARIES');
  const keywordKeys = getObjectLiteralKeysFromVariable(METADATA_TS_PATH, 'LOCALIZED_KEYWORDS');
  const kioskKeys = getObjectLiteralKeysFromVariable(EMBED_WIDGET_PATH, 'KIOSK_COPY');

  const details = queue.map((item) => {
    const dictPath = path.join(MESSAGES_DIR, `${item.code}.ts`);
    const hasFile = fs.existsSync(dictPath);
    const inLocales = activeLocales.includes(item.code);
    const inMeta = Boolean(localesMod.LOCALE_META?.[item.code]);
    const inDictionaries = dictKeys.has(item.code);
    const inKeywords = keywordKeys.has(item.code);
    const inKioskCopy = kioskKeys.has(item.code);
    const complete = hasFile && inLocales && inMeta && inDictionaries && inKeywords && inKioskCopy;
    return {
      ...item,
      hasFile,
      inLocales,
      inMeta,
      inDictionaries,
      inKeywords,
      inKioskCopy,
      complete,
    };
  });

  const pending = details.filter((d) => !d.complete);
  return {
    allTargetLocales,
    activeLocales,
    completedCount: activeLocales.length,
    totalTargetCount: allTargetLocales.length,
    allComplete: pending.length === 0 && activeLocales.length === allTargetLocales.length,
    nextLocale: pending[0] ?? null,
    pendingLocales: pending.map((p) => p.code),
    queue: details,
  };
}

function verifyLocale(loc) {
  const errors = [];
  const queue = parseRolloutQueue();
  const queueSpec = queue.find((q) => q.code === loc);
  if (loc !== 'en' && !queueSpec) {
    errors.push(`Locale "${loc}" not found in ROLLOUT.md Section 2 queue.`);
  }

  const dictFilePath = path.join(MESSAGES_DIR, `${loc}.ts`);
  const filesToCheckBom = [
    dictFilePath,
    LOCALES_TS_PATH,
    INDEX_TS_PATH,
    METADATA_TS_PATH,
    EMBED_WIDGET_PATH,
  ];

  for (const f of filesToCheckBom) {
    if (!fs.existsSync(f)) {
      errors.push(`Missing required file: ${path.relative(ROOT, f)}`);
    } else if (hasUtf8Bom(f)) {
      errors.push(`File has UTF-8 BOM (must be UTF-8 without BOM): ${path.relative(ROOT, f)}`);
    }
  }

  if (!fs.existsSync(dictFilePath)) {
    return { ok: false, locale: loc, errors };
  }

  const rawDictSource = fs.readFileSync(dictFilePath, 'utf8');
  if (/\bas\s+any\b|@ts-ignore|@ts-expect-error/.test(rawDictSource)) {
    errors.push(`${path.relative(ROOT, dictFilePath)} contains forbidden type escape (as any / @ts-ignore).`);
  }

  // Evaluate EN and target dictionaries
  const enMod = evalTsCjsModule(path.join(MESSAGES_DIR, 'en.ts'));
  const EN_DICTIONARY = enMod.EN_DICTIONARY;
  const exportName = `${loc.toUpperCase()}_DICTIONARY`;
  let LOC_DICTIONARY = null;

  try {
    const locMod = evalTsCjsModule(dictFilePath);
    LOC_DICTIONARY = locMod[exportName];
    if (!LOC_DICTIONARY) {
      errors.push(`${path.relative(ROOT, dictFilePath)} does not export ${exportName}.`);
    }
  } catch (err) {
    errors.push(err instanceof Error ? err.message : String(err));
  }

  // Check registration files
  const localesMod = evalTsCjsModule(LOCALES_TS_PATH);
  if (!(localesMod.LOCALES ?? []).includes(loc)) {
    errors.push(`LOCALES in locales.ts does not include "${loc}".`);
  }
  const meta = localesMod.LOCALE_META?.[loc];
  if (!meta) {
    errors.push(`LOCALE_META in locales.ts is missing "${loc}".`);
  } else if (queueSpec) {
    for (const field of ['code', 'nativeName', 'shortLabel', 'intlTag', 'ogLocale']) {
      if (meta[field] !== queueSpec[field]) {
        errors.push(
          `LOCALE_META.${loc}.${field} is "${meta[field]}", expected "${queueSpec[field]}".`,
        );
      }
    }
  }

  const dictKeys = getObjectLiteralKeysFromVariable(INDEX_TS_PATH, 'DICTIONARIES');
  if (!dictKeys.has(loc)) {
    errors.push(`DICTIONARIES in messages/index.ts is missing key "${loc}".`);
  }
  const keywordKeys = getObjectLiteralKeysFromVariable(METADATA_TS_PATH, 'LOCALIZED_KEYWORDS');
  if (!keywordKeys.has(loc)) {
    errors.push(`LOCALIZED_KEYWORDS in metadata.ts is missing key "${loc}".`);
  }
  const kioskKeys = getObjectLiteralKeysFromVariable(EMBED_WIDGET_PATH, 'KIOSK_COPY');
  if (!kioskKeys.has(loc)) {
    errors.push(`KIOSK_COPY in EmbedPlayerWidget.tsx is missing key "${loc}".`);
  }

  if (!LOC_DICTIONARY || !EN_DICTIONARY) {
    return { ok: false, locale: loc, errors };
  }

  const enLeaves = collectLeafEntries(EN_DICTIONARY);
  const enMap = new Map(enLeaves.map((e) => [e.path, e.value]));
  const locLeaves = collectLeafEntries(LOC_DICTIONARY);
  const locMap = new Map(locLeaves.map((e) => [e.path, e.value]));

  const missingKeys = [...enMap.keys()].filter((k) => !locMap.has(k));
  const extraKeys = [...locMap.keys()].filter((k) => !enMap.has(k));
  if (missingKeys.length) errors.push(`Missing keys (${missingKeys.length}): ${missingKeys.slice(0, 10).join(', ')}`);
  if (extraKeys.length) errors.push(`Extra keys (${extraKeys.length}): ${extraKeys.slice(0, 10).join(', ')}`);

  let placeholderMismatches = [];
  let forbiddenMatches = [];
  let emptyLeaves = [];
  let cedillaMatches = [];
  let neverTranslateViolations = [];
  let warnings = [];

  for (const [leafPath, enValue] of enMap.entries()) {
    const locValue = locMap.get(leafPath);
    if (leafPath === 'privacyPage.bindingLanguageNote') {
      if (loc === 'en') {
        if (locValue !== null) errors.push('en privacyPage.bindingLanguageNote must be null.');
      } else if (typeof locValue !== 'string' || locValue.trim().length < 20) {
        errors.push(`${loc}.privacyPage.bindingLanguageNote must be a non-empty translated string.`);
      }
      continue;
    }

    if (typeof locValue !== 'string' || locValue.trim().length === 0) {
      emptyLeaves.push(leafPath);
      continue;
    }

    if (typeof enValue === 'string') {
      const enPh = extractPlaceholders(enValue);
      const locPh = extractPlaceholders(locValue);
      if (enPh.join(',') !== locPh.join(',')) {
        placeholderMismatches.push(`${leafPath} (expected ${enPh.join(',')} got ${locPh.join(',')})`);
      }
      for (const token of STRICT_NEVER_TRANSLATE_TOKENS) {
        if (enValue.includes(token) && !locValue.includes(token)) {
          neverTranslateViolations.push(`${leafPath} missing verbatim token "${token}"`);
        }
      }
      for (const token of ADVISORY_NEVER_TRANSLATE_TOKENS) {
        if (enValue.includes(token) && !locValue.includes(token)) {
          if (leafPath.startsWith('downloadPage.')) {
            neverTranslateViolations.push(`${leafPath} missing verbatim token "${token}"`);
          } else {
            warnings.push(`${leafPath} omits "${token}"`);
          }
        }
      }
    }

    if (
      FORBIDDEN_ADDRESS_REGEX.test(locValue) ||
      FORBIDDEN_PRICE_POINTS_REGEX.test(locValue) ||
      FORBIDDEN_YOURADIO_REGEX.test(locValue)
    ) {
      forbiddenMatches.push(`${leafPath}: "${locValue}"`);
    }

    if (loc === 'ro' && ROMANIAN_CEDILLA_REGEX.test(locValue)) {
      cedillaMatches.push(leafPath);
    }
  }

  // Also check raw source file against forbidden patterns
  if (FORBIDDEN_ADDRESS_REGEX.test(rawDictSource)) {
    errors.push(`Raw ${loc}.ts matches FORBIDDEN_ADDRESS_REGEX (${FORBIDDEN_ADDRESS_REGEX}).`);
  }
  if (FORBIDDEN_PRICE_POINTS_REGEX.test(rawDictSource)) {
    errors.push(`Raw ${loc}.ts matches FORBIDDEN_PRICE_POINTS_REGEX (${FORBIDDEN_PRICE_POINTS_REGEX}).`);
  }
  if (FORBIDDEN_YOURADIO_REGEX.test(rawDictSource)) {
    errors.push(`Raw ${loc}.ts matches FORBIDDEN_YOURADIO_REGEX (${FORBIDDEN_YOURADIO_REGEX}).`);
  }

  if (emptyLeaves.length) errors.push(`Empty/non-string leaves (${emptyLeaves.length}): ${emptyLeaves.slice(0, 10).join(', ')}`);
  if (placeholderMismatches.length) {
    errors.push(`Placeholder mismatches (${placeholderMismatches.length}): ${placeholderMismatches.slice(0, 10).join('; ')}`);
  }
  if (forbiddenMatches.length) {
    errors.push(`Forbidden string matches (${forbiddenMatches.length}): ${forbiddenMatches.slice(0, 5).join('; ')}`);
  }
  if (cedillaMatches.length) {
    errors.push(`Romanian cedilla characters used instead of comma-below: ${cedillaMatches.join(', ')}`);
  }
  if (neverTranslateViolations.length) {
    errors.push(
      `Never-Translate token violations (${neverTranslateViolations.length}): ${neverTranslateViolations.slice(0, 10).join('; ')}`,
    );
  }

  if (loc !== 'en') {
    for (const section of ['meta', 'player', 'downloadPage', 'privacyPage', 'footer']) {
      const stats = computeTranslationDiffRatio(EN_DICTIONARY[section], LOC_DICTIONARY[section]);
      if (stats.ratio < 0.75) {
        errors.push(
          `Section "${section}" translation ratio too low (${stats.different}/${stats.total} = ${(stats.ratio * 100).toFixed(1)}%, min 75%).`,
        );
      }
    }
  }

  return {
    ok: errors.length === 0,
    locale: loc,
    enLeafCount: enLeaves.length,
    locLeafCount: locLeaves.length,
    bindingLanguageNoteLength:
      typeof LOC_DICTIONARY.privacyPage?.bindingLanguageNote === 'string'
        ? LOC_DICTIONARY.privacyPage.bindingLanguageNote.length
        : null,
    warnings,
    errors,
  };
}

function runCommandOrThrow(cmd, cwd = ROOT) {
  const res = spawnSync(cmd, {
    cwd,
    shell: true,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error(`Command failed (exit ${res.status}): ${cmd}`);
  }
}

function getLocaleTouchedPaths(loc) {
  return [
    `apps/web/src/lib/i18n/messages/${loc}.ts`,
    'apps/web/src/lib/i18n/locales.ts',
    'apps/web/src/lib/i18n/messages/index.ts',
    'apps/web/src/lib/i18n/metadata.ts',
    'apps/web/src/components/EmbedPlayerWidget.tsx',
  ];
}

function hasUnrelatedDirtyFiles(loc) {
  const res = spawnSync('git', ['status', '--porcelain', '-uall'], {
    cwd: ROOT,
    encoding: 'utf8',
  });
  if (res.status !== 0) return false;
  const allowed = new Set(getLocaleTouchedPaths(loc));
  for (const line of res.stdout.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const rawPath = line.slice(3).trim().replace(/^"|"$/g, '');
    const normalized = rawPath.includes(' -> ') ? rawPath.split(' -> ').pop().trim() : rawPath;
    if (!allowed.has(normalized.replace(/\\/g, '/'))) {
      return true;
    }
  }
  return false;
}

function setupWorktreeNodeModules(wtDir) {
  const rootNm = path.join(ROOT, 'node_modules');
  const wtNm = path.join(wtDir, 'node_modules');
  fs.mkdirSync(wtNm, { recursive: true });
  const createdJunctions = [];

  for (const entry of fs.readdirSync(rootNm, { withFileTypes: true })) {
    if (entry.name === '.vite') continue;
    const src = path.join(rootNm, entry.name);
    const dst = path.join(wtNm, entry.name);
    if (entry.name === '@ez2listen') {
      fs.mkdirSync(dst, { recursive: true });
      const wsMap = {
        core: path.join(wtDir, 'packages', 'core'),
        web: path.join(wtDir, 'apps', 'web'),
        desktop: path.join(wtDir, 'apps', 'desktop'),
      };
      for (const [pkg, target] of Object.entries(wsMap)) {
        const pkgDst = path.join(dst, pkg);
        fs.symlinkSync(target, pkgDst, 'junction');
        createdJunctions.push(pkgDst);
      }
      continue;
    }
    if (entry.isDirectory() || entry.isSymbolicLink()) {
      fs.symlinkSync(src, dst, 'junction');
      createdJunctions.push(dst);
    } else if (entry.isFile()) {
      fs.copyFileSync(src, dst);
    }
  }
  return createdJunctions;
}

function runInCleanWorktree(loc, fn) {
  const wtDir = path.join(os.tmpdir(), `ez2listen-i18n-wt-${loc}-${process.pid}-${Date.now()}`);
  let junctions = [];
  try {
    runCommandOrThrow(`git worktree add --detach "${wtDir}" HEAD`, ROOT);
    junctions = setupWorktreeNodeModules(wtDir);

    // Copy the 5 locale files + latest verify script into the clean worktree
    for (const rel of [...getLocaleTouchedPaths(loc), 'scripts/verify-i18n-rollout.mjs']) {
      const src = path.join(ROOT, rel);
      const dst = path.join(wtDir, rel);
      if (fs.existsSync(src)) {
        fs.mkdirSync(path.dirname(dst), { recursive: true });
        fs.copyFileSync(src, dst);
      }
    }

    // Preserve untracked .env.local if present so next build sees exact environment
    const envLocal = path.join(ROOT, 'apps', 'web', '.env.local');
    if (fs.existsSync(envLocal)) {
      fs.copyFileSync(envLocal, path.join(wtDir, 'apps', 'web', '.env.local'));
    }

    return fn(wtDir);
  } finally {
    // Unlink ONLY junctions first so real node_modules targets are never touched
    for (const j of junctions.reverse()) {
      try {
        if (fs.existsSync(j)) fs.rmdirSync(j);
      } catch {
        // Ignore cleanup errors
      }
    }
    try {
      const wtNm = path.join(wtDir, 'node_modules');
      if (fs.existsSync(wtNm)) fs.rmSync(wtNm, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors
    }
    const rmRes = spawnSync('git', ['worktree', 'remove', '--force', wtDir], {
      cwd: ROOT,
      stdio: 'ignore',
    });
    if (rmRes.status !== 0 && fs.existsSync(wtDir)) {
      fs.rmSync(wtDir, { recursive: true, force: true });
      spawnSync('git', ['worktree', 'prune'], { cwd: ROOT, stdio: 'ignore' });
    }
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.status || !opts.locale) {
    const status = getStatusReport();
    if (opts.json) {
      console.log(JSON.stringify(status, null, 2));
    } else {
      console.log(
        `EZ2Listen i18n Rollout: ${status.completedCount}/${status.totalTargetCount} locales active (${status.activeLocales.join(', ')})`,
      );
      console.log(
        status.allComplete
          ? 'STATUS: ALL 11 LOCALES COMPLETE!'
          : `NEXT: ${status.nextLocale.code} (${status.nextLocale.nativeName}) | Pending: ${status.pendingLocales.join(', ')}`,
      );
    }
    if (!opts.locale) {
      process.exit(0);
    }
  }

  const report = verifyLocale(opts.locale);
  if (!opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(JSON.stringify(report, null, 2));
  }

  if (!report.ok) {
    process.exit(1);
  }

  if (opts.verifyFull) {
    const runSuite = (cwd, inWorktree = false) => {
      const vitestExtra = inWorktree ? ' --pool=forks' : '';
      runCommandOrThrow('npm run typecheck', cwd);
      runCommandOrThrow(
        `npm test --workspace=apps/web -- tests/i18n.test.ts tests/seo-aeo-analytics.test.ts${vitestExtra}`,
        cwd,
      );
      runCommandOrThrow(`npm test --workspace=packages/core${vitestExtra ? ' -- --pool=forks' : ''}`, cwd);
      runCommandOrThrow('npm run build:web', cwd);
    };

    try {
      runSuite(ROOT, false);
    } catch (rootErr) {
      if (!hasUnrelatedDirtyFiles(opts.locale)) {
        throw rootErr;
      }
      console.warn(
        `[verify-i18n-rollout] Root check failed while unrelated dirty files exist (${rootErr.message}); retrying --verify-full in clean isolated HEAD worktree.`,
      );
      runInCleanWorktree(opts.locale, (wt) => runSuite(wt, true));
    }
  }
}

main();
