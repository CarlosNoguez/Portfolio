// Content guard: scans the built site (dist/) for things that must never be
// published. Run after `npm run build`: `npm run test:content`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');

const DISCLAIMER = {
  en: 'Not therapy or an emergency service.',
  es: 'No es terapia ni un servicio de emergencia.',
};

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (name.endsWith('.html')) out.push(full);
  }
  return out;
}

function loadPages() {
  assert.ok(
    existsSync(dist),
    `dist/ not found at ${dist}. Run \`npm run build\` before the content guard.`,
  );
  return walk(dist).map((file) => {
    const rel = relative(dist, file).split(sep).join('/');
    return { rel, html: readFileSync(file, 'utf8') };
  });
}

/** Visible-ish text: drop scripts/styles and tags, decode the usual entities. */
function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ');
}

const isWork = (rel, slug) => new RegExp(`(^|/)work/${slug}/`).test(rel);

function offenders(pages, check) {
  return pages.filter((p) => check(p)).map((p) => p.rel);
}

const pages = (() => {
  try {
    return loadPages();
  } catch (err) {
    return err;
  }
})();

function needPages() {
  if (pages instanceof Error) throw pages;
  return pages;
}

test('dist/ exists and contains case-study pages', () => {
  const all = needPages();
  for (const slug of ['eight', 'sebox']) {
    const found = all.filter((p) => isWork(p.rel, slug));
    assert.ok(
      found.length >= 2,
      `no case-study pages found for work/${slug}/ (expected EN and ES, found ${found.length})`,
    );
  }
});

test('no phone, WhatsApp or Instagram anywhere', () => {
  const bad = offenders(needPages(), (p) => /\+54|wa\.me|whatsapp|instagram/i.test(p.html));
  assert.deepEqual(bad, [], `contact channels that must not be published: ${bad.join(', ')}`);
});

test('no repository links to Eight or SeBox', () => {
  const bad = offenders(needPages(), (p) => /github\.com\/[^"]*(eight|sebox)/i.test(p.html));
  assert.deepEqual(bad, [], `repo links found in: ${bad.join(', ')}`);
});

test('no internal names, torrents or unpublished sections', () => {
  const re = /torrent|LicenseGen|CURSOR\.md|Claude outputs|Notas internas|Restricciones de publicaci/i;
  const bad = offenders(needPages(), (p) => re.test(p.html));
  assert.deepEqual(bad, [], `forbidden strings found in: ${bad.join(', ')}`);
});

test('case studies never mention Clarika', () => {
  const bad = offenders(
    needPages(),
    (p) => (isWork(p.rel, 'eight') || isWork(p.rel, 'sebox')) && /clarika/i.test(p.html),
  );
  assert.deepEqual(bad, [], `Clarika mentioned in: ${bad.join(', ')}`);
});

/** Values of every content="..." attribute (meta description, OG/Twitter tags). */
function contentAttrs(html) {
  return [...html.matchAll(/\bcontent\s*=\s*"([^"]*)"/gi)].map((m) => m[1]).join(' \n ');
}

/** Visible text plus meta/OG content values, so both are held to the same rules. */
const scanText = (html) => `${textOf(html)} \n ${textOf(contentAttrs(html))}`;

function snippet(text, index) {
  return text.slice(Math.max(0, index - 40), index + 30);
}

/** Matches of `re` in `text` whose preceding text does not match `allowBefore`
 *  and whose following text does not match `allowAfter`. */
function hits(text, re, { allowBefore, allowAfter } = {}) {
  const out = [];
  for (const m of text.matchAll(re)) {
    const before = text.slice(Math.max(0, m.index - 12), m.index);
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 12);
    if (allowBefore && allowBefore.test(before)) continue;
    if (allowAfter && allowAfter.test(after)) continue;
    out.push(snippet(text, m.index));
  }
  return out;
}

const WEBSITE = {
  eight: 'https://carlosnoguez.github.io/eight-web/',
  sebox: 'https://carlosnoguez.github.io/sebox-web/',
};

const SEBOX_MAILTO = {
  en: 'mailto:carlosrnoguez@gmail.com?subject=SeBox%20trial%20%2F%20Pro',
  es: 'mailto:carlosrnoguez@gmail.com?subject=SeBox%20prueba%20%2F%20Pro',
};

const langOf = (rel) => (/(^|\/)es\//.test(rel) ? 'es' : 'en');

/** Decode the few entities Astro may emit inside attribute values. */
const attr = (v) => v.replace(/&amp;/g, '&').replace(/&#38;/g, '&');

/** Every <a ...> tag as a map of its attributes. */
function anchors(html) {
  return [...html.matchAll(/<a\b([^>]*)>/gi)].map((m) => {
    const out = {};
    for (const a of m[1].matchAll(/([\w:-]+)\s*=\s*"([^"]*)"/g)) out[a[1].toLowerCase()] = attr(a[2]);
    return out;
  });
}

test('SeBox is never described as launched, released or in production', () => {
  const problems = [];
  for (const p of needPages().filter((x) => isWork(x.rel, 'sebox'))) {
    const text = scanText(p.html);
    for (const s of hits(text, /\blaunched\b|\breleased\b|\blanzad[oa]s?\b|in production|en producción/gi)) {
      problems.push(`${p.rel}: "...${s}..."`);
    }
  }
  assert.deepEqual(problems, [], `SeBox described as launched/released/in production:\n${problems.join('\n')}`);
});

test('SeBox never talks about users', () => {
  const problems = [];
  for (const p of needPages().filter((x) => isWork(x.rel, 'sebox'))) {
    const text = scanText(p.html);
    for (const s of [
      ...hits(text, /\busers?\b/gi, { allowAfter: /^[\s-]mode\b/i }),
      ...hits(text, /\busuarios?\b/gi, { allowBefore: /\bmodo\s+$/i }),
    ]) {
      problems.push(`${p.rel}: "...${s}..."`);
    }
  }
  assert.deepEqual(problems, [], `SeBox mentions users:\n${problems.join('\n')}`);
});

/** The HTML of the element that carries `marker` (e.g. data-world="sebox"),
 *  up to its matching closing tag. Returns '' when the marker is absent. */
function elementWith(html, marker) {
  const at = html.indexOf(marker);
  if (at === -1) return '';
  const open = html.lastIndexOf('<', at);
  const tag = html.slice(open + 1).match(/^[a-z0-9-]+/i)[0];
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, 'gi');
  re.lastIndex = open;
  let depth = 0;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(open, m.index + m[0].length);
  }
  return html.slice(open);
}

const isHome = (rel) => rel === 'index.html' || rel === 'es/index.html';

test('the SeBox world on the home follows the SeBox wording rules', () => {
  const homes = needPages().filter((p) => isHome(p.rel));
  assert.equal(homes.length, 2, 'expected the EN and ES home pages');
  const problems = [];
  for (const p of homes) {
    const world = elementWith(p.html, 'data-world="sebox"');
    if (!world) {
      problems.push(`${p.rel}: no [data-world="sebox"] block`);
      continue;
    }
    const text = textOf(world);
    for (const s of [
      ...hits(text, /\blaunched\b|\breleased\b|\blanzad[oa]s?\b|in production|en producción/gi),
      ...hits(text, /\busers?\b/gi, { allowAfter: /^[\s-]mode\b/i }),
      ...hits(text, /\busuarios?\b/gi, { allowBefore: /\bmodo\s+$/i }),
    ]) {
      problems.push(`${p.rel}: "...${s}..."`);
    }
    if (!anchors(world).some((a) => a.href === SEBOX_MAILTO[langOf(p.rel)])) problems.push(`${p.rel}: mailto CTA missing`);
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('every case study links to its website in a new tab with rel=noopener', () => {
  const problems = [];
  for (const slug of ['eight', 'sebox']) {
    for (const p of needPages().filter((x) => isWork(x.rel, slug))) {
      const links = anchors(p.html).filter((a) => a.href === WEBSITE[slug]);
      if (links.length === 0) {
        problems.push(`${p.rel}: no link to ${WEBSITE[slug]}`);
        continue;
      }
      for (const a of links) {
        if (a.target !== '_blank') problems.push(`${p.rel}: website link without target=_blank`);
        if (!/(^|\s)noopener(\s|$)/.test(a.rel ?? '')) problems.push(`${p.rel}: website link without rel=noopener`);
      }
    }
  }
  assert.deepEqual(problems, [], problems.join('\n'));
});

test('SeBox pages carry the trial / Pro mailto CTA', () => {
  const sebox = needPages().filter((p) => isWork(p.rel, 'sebox'));
  assert.ok(sebox.length > 0, 'no SeBox case-study pages found');
  const missing = sebox
    .filter((p) => !anchors(p.html).some((a) => a.href === SEBOX_MAILTO[langOf(p.rel)]))
    .map((p) => p.rel);
  assert.deepEqual(missing, [], `mailto CTA missing in: ${missing.join(', ')}`);
});

test('Eight is never described as published in the stores', () => {
  const re = /published (on|in) the (app )?stores|publicada en (las )?tiendas/i;
  const bad = offenders(
    needPages().filter((p) => isWork(p.rel, 'eight')),
    (p) => re.test(p.html) || re.test(scanText(p.html)),
  );
  assert.deepEqual(bad, [], `Eight described as published in the stores: ${bad.join(', ')}`);
});

test('Eight pages carry the disclaimer', () => {
  const eight = needPages().filter((p) => isWork(p.rel, 'eight'));
  assert.ok(eight.length > 0, 'no Eight case-study pages found');
  const missing = eight
    .filter((p) => {
      return !textOf(p.html).includes(DISCLAIMER[langOf(p.rel)]);
    })
    .map((p) => p.rel);
  assert.deepEqual(missing, [], `disclaimer missing in: ${missing.join(', ')}`);
});

test('no dev preview pages are published or listed in the sitemap', () => {
  const bad = offenders(needPages(), (p) => /(^|\/)dev\//.test(p.rel));
  assert.deepEqual(bad, [], `dev pages in dist: ${bad.join(', ')}`);
  const maps = readdirSync(dist).filter((n) => /^sitemap.*\.xml$/.test(n));
  assert.ok(maps.length > 0, 'no sitemap in dist');
  for (const m of maps) {
    const xml = readFileSync(join(dist, m), 'utf8');
    assert.ok(!/\/dev\//.test(xml), `${m} lists a /dev/ page`);
  }
});

test('private sources are never copied into dist', () => {
  const all = (dir) =>
    readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? all(join(dir, n)) : [n]));
  const files = all(dist);
  const bad = files.filter((n) => /\.md$|^how_am_i|^resume\.|^data\.json$/i.test(n));
  assert.deepEqual(bad, [], `private source files in dist: ${bad.join(', ')}`);
});
