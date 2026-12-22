import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { deckCharacters, readSubset, staleCharacters } from './lib/font-chars.mjs';
import { isInsideLocalRoots, outsideFilesAllowed, parseCliArgs, resolveDeckUrl, withPage } from './lib/browser.mjs';

function printUsage() {
  console.error('Usage: node scripts/bundle-share.mjs <deck.html> [--out deck-share.html] [--pictures=false]');
}

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.m4a': 'audio/mp4',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.json': 'application/json',
};

function isExternalOrSpecial(ref) {
  const trimmed = ref.trim();
  return (
    !trimmed ||
    trimmed.startsWith('#') ||
    /^(https?:|data:|blob:|mailto:|tel:|javascript:)/i.test(trimmed)
  );
}

// The bundle is made to be passed on, so it may only swallow files from the
// deck's own folder. Without this, a deck from someone else could reference
// "../../.ssh/id_rsa" and the file would travel inside the share HTML.
let bundleRoot = null;

function insideDeckFolder(filePath, ref, contextLabel) {
  if (!bundleRoot || outsideFilesAllowed() || isInsideLocalRoots(filePath, [bundleRoot])) {
    return filePath;
  }
  throw new Error(
    `Refusing to bundle "${ref}" referenced in ${contextLabel}: it resolves to ${filePath}, ` +
      `outside the deck folder ${bundleRoot}. Move the file next to the deck, or set ` +
      'BEATDECK_ALLOW_OUTSIDE_FILES=1 if you wrote this deck and trust it.'
  );
}

function resolveLocalRef(ref, baseDir, contextLabel) {
  const cleanRef = ref.split('#')[0].split('?')[0].trim();
  let decodedRef = cleanRef;
  try {
    decodedRef = decodeURIComponent(cleanRef);
  } catch {
    decodedRef = cleanRef;
  }

  const decodedPath = path.resolve(baseDir, decodedRef);
  if (fs.existsSync(decodedPath)) {
    return insideDeckFolder(decodedPath, ref, contextLabel);
  }

  const rawPath = path.resolve(baseDir, cleanRef);
  if (fs.existsSync(rawPath)) {
    return insideDeckFolder(rawPath, ref, contextLabel);
  }

  throw new Error(`Missing local asset "${ref}" referenced in ${contextLabel} (${decodedPath})`);
}

function fileToDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_MAP[ext] || 'application/octet-stream';
  const base64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${base64}`;
}

function inlineCssUrls(cssText, cssDir, contextLabel, visited = new Set()) {
  let out = cssText.replace(
    /@import\s+(?:url\(\s*(['"]?)([^'")\s]+)\1\s*\)|(['"])([^'"]+)\3)([^;]*);/gi,
    (match, _q1, uRef, _q2, sRef, mediaRaw) => {
      const ref = (uRef || sRef || '').trim();
      if (!ref || isExternalOrSpecial(ref)) return match;
      const importedPath = resolveLocalRef(ref, cssDir, contextLabel);
      if (visited.has(importedPath)) {
        return `/* skipped cyclic @import: ${path.basename(importedPath)} */`;
      }
      const nextVisited = new Set(visited);
      nextVisited.add(importedPath);
      const importedCss = fs.readFileSync(importedPath, 'utf8');
      const inlined = inlineCssUrls(importedCss, path.dirname(importedPath), importedPath, nextVisited);
      const media = (mediaRaw || '').trim();
      return media ? `@media ${media} {\n${inlined}\n}` : inlined;
    }
  );

  out = out.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, (match, _quote, rawRef) => {
    const ref = rawRef.trim();
    if (isExternalOrSpecial(ref)) return match;
    const assetPath = resolveLocalRef(ref, cssDir, contextLabel);
    const dataUri = fileToDataUri(assetPath);
    return `url("${dataUri}")`;
  });

  return out;
}

function parseAttributes(attrText) {
  const attrs = {};
  const re = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let m;
  while ((m = re.exec(attrText))) {
    const name = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs[name] = val;
  }
  return attrs;
}

function inlineAttrValue(tagText, attrNameRegex, baseDir, contextLabel) {
  return tagText.replace(
    new RegExp(`(^|\\s)(${attrNameRegex})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'gi'),
    (match, lead, attrName, q1, q2, q3) => {
      const val = q1 ?? q2 ?? q3 ?? '';
      if (!val || isExternalOrSpecial(val)) return match;
      const assetPath = resolveLocalRef(val, baseDir, contextLabel);
      const dataUri = fileToDataUri(assetPath);
      return `${lead}${attrName}="${dataUri}"`;
    }
  );
}

function inlineSrcsetValue(tagText, baseDir, contextLabel) {
  return tagText.replace(
    /(^|\s)(srcset)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi,
    (match, lead, attrName, q1, q2) => {
      const rawVal = q1 ?? q2 ?? '';
      if (!rawVal.trim()) return match;
      const entries = rawVal
        .split(',')
        .map((entry) => {
          const trimmed = entry.trim();
          if (!trimmed) return '';
          const parts = trimmed.split(/\s+/);
          const urlPart = parts[0];
          if (!urlPart || isExternalOrSpecial(urlPart)) return trimmed;
          const assetPath = resolveLocalRef(urlPart, baseDir, contextLabel);
          const dataUri = fileToDataUri(assetPath);
          return [dataUri, ...parts.slice(1)].join(' ');
        })
        .filter(Boolean);
      return `${lead}${attrName}="${entries.join(', ')}"`;
    }
  );
}

function checkNoUnresolvedRefs(maskedHtml, inlinedStyles) {
  const unresolved = [];

  const attrRe = /<(link|script|img|source|audio|video|image)\b([^>]*)>/gi;
  let m;
  while ((m = attrRe.exec(maskedHtml))) {
    const tag = m[1].toLowerCase();
    const attrs = parseAttributes(m[2]);
    const candidates = [attrs.src, attrs.href, attrs['xlink:href'], attrs.poster].filter(Boolean);
    for (const ref of candidates) {
      if (!isExternalOrSpecial(ref)) {
        unresolved.push(`<${tag}> -> ${ref}`);
      }
    }
    if (attrs.srcset) {
      for (const entry of attrs.srcset.split(',')) {
        const urlPart = entry.trim().split(/\s+/)[0];
        if (urlPart && !isExternalOrSpecial(urlPart)) {
          unresolved.push(`<${tag} srcset> -> ${urlPart}`);
        }
      }
    }
  }

  for (const css of inlinedStyles) {
    const urlRe = /url\(\s*(['"]?)([^'")]+)\1\s*\)/gi;
    let um;
    while ((um = urlRe.exec(css))) {
      const ref = um[2].trim();
      if (!isExternalOrSpecial(ref)) {
        unresolved.push(`CSS url() -> ${ref}`);
      }
    }
  }

  return unresolved;
}

function bundleDeck(inputPath) {
  const absInput = path.resolve(inputPath);
  if (!fs.existsSync(absInput)) {
    throw new Error(`Deck file not found: ${absInput}`);
  }
  const deckDir = path.dirname(absInput);
  bundleRoot = deckDir;
  let html = fs.readFileSync(absInput, 'utf8');

  const nonce = crypto.randomBytes(6).toString('hex');
  const tokens = [];
  const maskToken = (content) => {
    const id = tokens.length;
    tokens.push(content);
    return `__BD_MASK_${nonce}_${id}__`;
  };

  // 1. Mask HTML comments first so commented-out tags are never touched or checked
  html = html.replace(/<!--[\s\S]*?-->/g, (comment) => maskToken(comment));

  // 2. Inline external <script src="..."> and mask all <script> blocks
  html = html.replace(/<script\b([^>]*?)>([\s\S]*?)<\/script>/gi, (fullMatch, attrText, body) => {
    const attrs = parseAttributes(attrText);
    if (attrs.src && !isExternalOrSpecial(attrs.src)) {
      const scriptPath = resolveLocalRef(attrs.src, deckDir, absInput);
      const jsText = fs.readFileSync(scriptPath, 'utf8').replace(/<\/script/gi, '<\\/script');
      const cleanedAttrs = attrText.replace(/(^|\s)src\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, '');
      return maskToken(`<script${cleanedAttrs}>\n${jsText}\n</script>`);
    }
    return maskToken(fullMatch);
  });

  // 3. Inline CSS url(...) inside <style> blocks and mask them
  const inlinedStyles = [];
  html = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_fullMatch, attrText, cssText) => {
    const inlined = inlineCssUrls(cssText, deckDir, absInput);
    inlinedStyles.push(inlined);
    return maskToken(`<style${attrText}>${inlined}</style>`);
  });

  // 4. Inline <link rel="stylesheet" href="..."> and icon/asset <link>
  html = html.replace(/<link\b([^>]*)>/gi, (fullMatch, attrText) => {
    const attrs = parseAttributes(attrText);
    const href = attrs.href;
    if (!href || isExternalOrSpecial(href)) return fullMatch;

    const rel = (attrs.rel || '').toLowerCase();
    const assetPath = resolveLocalRef(href, deckDir, absInput);
    if (rel.split(/\s+/).includes('stylesheet')) {
      const rawCss = fs.readFileSync(assetPath, 'utf8');
      const inlinedCss = inlineCssUrls(rawCss, path.dirname(assetPath), assetPath, new Set([assetPath]));
      inlinedStyles.push(inlinedCss);
      const mediaAttr = attrs.media ? ` media="${attrs.media}"` : '';
      return maskToken(`<style${mediaAttr}>\n${inlinedCss}\n</style>`);
    }

    return inlineAttrValue(fullMatch, 'href', deckDir, absInput);
  });

  // 5. Base64-encode local <img/source/audio/video> src, srcset, and poster attributes
  html = html.replace(/<(img|source|audio|video)\b([^>]*)>/gi, (fullMatch) => {
    let updated = inlineAttrValue(fullMatch, 'src', deckDir, absInput);
    updated = inlineAttrValue(updated, 'poster', deckDir, absInput);
    updated = inlineSrcsetValue(updated, deckDir, absInput);
    return updated;
  });

  // 6. Base64-encode local SVG <image href="..." / xlink:href="...">
  html = html.replace(/<image\b([^>]*)>/gi, (fullMatch) => {
    return inlineAttrValue(fullMatch, '(?:xlink:)?href', deckDir, absInput);
  });

  // 7. Inline CSS url(...) inside style="..." attributes
  html = html.replace(/(^|\s)style\s*=\s*("([^"]*)"|'([^']*)')/gi, (fullMatch, lead, _q, dVal, sVal) => {
    const val = dVal ?? sVal ?? '';
    if (!/url\(/i.test(val)) return fullMatch;
    const inlined = inlineCssUrls(val, deckDir, absInput);
    inlinedStyles.push(inlined);
    const quote = dVal !== undefined ? '"' : "'";
    const escaped = quote === '"' ? inlined.replace(/"/g, '&quot;') : inlined.replace(/'/g, '&#39;');
    return `${lead}style=${quote}${escaped}${quote}`;
  });

  const unresolved = checkNoUnresolvedRefs(html, inlinedStyles);
  if (unresolved.length > 0) {
    throw new Error(`Unresolved local references remain:\n  - ${unresolved.join('\n  - ')}`);
  }

  // Restore masked comments, <script>, and <style> blocks
  const restoreRe = new RegExp(`__BD_MASK_${nonce}_(\\d+)__`, 'g');
  html = html.replace(restoreRe, (_m, id) => tokens[Number(id)]);

  return html;
}

// A file opened from a chat or a phone's own file preview often runs no scripts, and then a deck is an empty page.
// So the share file also carries a picture of every page, which only shows where scripts are off.
const PICTURE_NOTE = {
  'zh-hans': '这里看到的是图片版，往下滑可以看完每一页。用浏览器打开这个文件，才能翻页、播放动画和操作页面。',
  zh: '這裡看到的是圖片版，往下滑可以看完每一頁。用瀏覽器打開這個檔案，才能翻頁、播放動畫和操作頁面。',
  en: 'These are pictures of the pages; scroll down to see them all. Open this file in a web browser to turn the pages, play the motion and use the controls.',
};
async function addPictures(bundledPath) {
  const { lang, shots } = await withPage(resolveDeckUrl(bundledPath, { still: true, bare: true, p: 1 }), { viewport: { width: 1440, height: 810 } }, async (page) => {
    const info = await page.evaluate(() => ({ lang: document.documentElement.lang || '', keep: window.__beatdeck.list().map((b, i) => (b.pdfSkip ? -1 : i)).filter((i) => i >= 0) }));
    const pictures = [];
    for (const i of info.keep) {
      await page.evaluate((k) => new Promise((done) => { window.__beatdeck.goTo(k); requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 60))); }), i);
      pictures.push((await page.screenshot({ type: 'jpeg', quality: 72 })).toString('base64'));
    }
    return { lang: info.lang.toLowerCase(), shots: pictures };
  });
  const note = PICTURE_NOTE[/^zh-(hans|cn|sg)/.test(lang) ? 'zh-hans' : lang.startsWith('zh') ? 'zh' : 'en'];
  const block = '<noscript><style>body{margin:0!important;height:auto!important;overflow:auto!important;background:#1b1b1d!important}body>*:not(noscript){display:none!important}</style>'
    + `<p style="margin:0;padding:18px 20px;font:17px/1.6 sans-serif;color:#fff">${note}</p>`
    + shots.map((b64, k) => `<img src="data:image/jpeg;base64,${b64}" width="1440" height="810" alt="${k + 1} / ${shots.length}" style="display:block;width:100%;height:auto;margin:0 0 10px">`).join('')
    + '</noscript>';
  const html = fs.readFileSync(bundledPath, 'utf8');
  const body = /<body\b[^>]*>/i.exec(html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, (skip) => ' '.repeat(skip.length)));
  if (!body) throw new Error('no <body> tag to put them in');
  const at = body.index + body[0].length;
  fs.writeFileSync(bundledPath, html.slice(0, at) + block + html.slice(at), 'utf8');
  return shots.length;
}

async function main() {
  const { positional, flags } = parseCliArgs(process.argv.slice(2), new Set(['pictures']));
  if (positional.length === 0) {
    printUsage();
    process.exit(1);
  }

  const inputPath = path.resolve(positional[0]);
  const parsed = path.parse(inputPath);
  const defaultOut = path.join(parsed.dir, `${parsed.name}-share.html`);
  const outPath = path.resolve(String(flags.out || defaultOut));

  // Copy edited after the fonts were embedded: cut them again, so no word travels in another typeface.
  const subset = fs.existsSync(inputPath) ? readSubset(inputPath) : null;
  const added = subset ? staleCharacters(subset, deckCharacters(inputPath)) : [];
  if (added.length) {
    const again = spawnSync(process.execPath, [fileURLToPath(new URL('./fonts.mjs', import.meta.url)), inputPath], { encoding: 'utf8' });
    if (again.status === 0) console.log(`  ${added.length} new character(s) added to the embedded fonts: ${added.slice(0, 16).join('')}`);
    else console.warn(`WARN (fonts) ${added.length} character(s) are missing from the embedded fonts (${added.slice(0, 16).join('')}) and could not be added: ${String(again.stderr || again.error || '').trim().split('\n')[0]}`);
  }

  let bundled;
  try {
    bundled = bundleDeck(inputPath);
  } catch (error) {
    console.error(`BUNDLE FAIL: ${error.message}`);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, bundled, 'utf8');

  let pictures = 0;
  if (flags.pictures !== false && !/<noscript[^>]*>[^]*?<img/i.test(bundled)) { // a deck that brings its own pictures keeps them
    try {
      pictures = await addPictures(outPath);
    } catch (error) {
      console.warn(`WARN (pictures) the file works in a browser, but previews that run no scripts will show an empty page: ${error.message.split('\n')[0]}`);
    }
  }

  const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
  console.log(`BUNDLE PASS (${sizeKB} KB self-contained HTML${pictures ? `, with ${pictures} page pictures for previews that run no scripts` : ''}) -> ${outPath}`);
}

main().catch((error) => {
  console.error(`BUNDLE FAIL: ${error.message}`);
  process.exit(1);
});
