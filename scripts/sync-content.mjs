#!/usr/bin/env node
/**
 * Syncs pure-Markdown content from DLPR-Wiki (Backend) into this Docusaurus
 * Frontend repository (./docs and ./blog), rewrites cross-plugin blog->wiki
 * relative links into /wiki/... URLs, and generates static/llms.txt & llms-full.txt.
 *
 * Raw staging notes (raw/) and templates (templates/) are intentionally excluded.
 */
import fs from 'node:fs';
import path from 'node:path';

const SITE_ROOT = process.cwd();
const WIKI_REPO_ROOT = process.env.WIKI_PATH
  ? path.resolve(process.env.WIKI_PATH)
  : path.resolve(SITE_ROOT, '../DLPR-Wiki');

const SRC_WIKI_DIR = path.join(WIKI_REPO_ROOT, 'wiki');
const SRC_BLOG_DIR = path.join(WIKI_REPO_ROOT, 'blog');
const DEST_DOCS_DIR = path.join(SITE_ROOT, 'docs');
const DEST_BLOG_DIR = path.join(SITE_ROOT, 'blog');
const STATIC_DIR = path.join(SITE_ROOT, 'static');
const BASE_URL = 'https://dlpr-fundamental.github.io';

const IGNORED_FILES = new Set(['.gitkeep', '.DS_Store', 'Thumbs.db']);

if (!fs.existsSync(SRC_WIKI_DIR) || !fs.existsSync(SRC_BLOG_DIR)) {
  console.error(
    `[sync-content] Could not find wiki/ and blog/ under WIKI_PATH="${WIKI_REPO_ROOT}".\n` +
      `Clone DLPR-Fundamental/DLPR-Wiki next to this repo or set WIKI_PATH=/path/to/DLPR-Wiki.`
  );
  process.exit(1);
}

function wikiRelToRoute(relNoExt) {
  if (relNoExt === 'index') return '/wiki';
  if (relNoExt.endsWith('/index')) {
    return `/wiki/${relNoExt.slice(0, -'/index'.length)}`;
  }
  return `/wiki/${relNoExt}`;
}

function rewriteBlogLine(line, srcBlogFile) {
  // Preserve inline code spans (`...`) while rewriting markdown links outside them.
  const segments = line.split(/(`[^`\n]+`)/g);
  return segments
    .map((segment, idx) => {
      if (idx % 2 === 1) return segment;
      return segment.replace(
        /(!?)\[([^\]]*)\]\(([^)\n]+)\)/g,
        (fullMatch, bang, label, rawInside) => {
          if (bang === '!') return fullMatch;

          const trimmed = rawInside.trim();
          let targetPart = '';
          let titleSuffix = '';

          if (trimmed.startsWith('<') && trimmed.includes('>')) {
            const endIdx = trimmed.indexOf('>');
            targetPart = trimmed.slice(1, endIdx).trim();
            titleSuffix = trimmed.slice(endIdx + 1);
          } else {
            const spaceMatch = trimmed.match(/^(\S+)([\s\S]*)$/);
            if (!spaceMatch) return fullMatch;
            targetPart = spaceMatch[1];
            titleSuffix = spaceMatch[2];
          }

          if (
            targetPart.startsWith('http://') ||
            targetPart.startsWith('https://') ||
            targetPart.startsWith('mailto:') ||
            targetPart.startsWith('tel:') ||
            targetPart.startsWith('#') ||
            targetPart.startsWith('/')
          ) {
            return fullMatch;
          }

          const hashIdx = targetPart.indexOf('#');
          const filePart = hashIdx >= 0 ? targetPart.slice(0, hashIdx) : targetPart;
          const hashPart = hashIdx >= 0 ? targetPart.slice(hashIdx) : '';
          if (!filePart) return fullMatch;

          const absTarget = path.resolve(path.dirname(srcBlogFile), filePart);
          const wikiRootResolved = path.resolve(SRC_WIKI_DIR);
          if (
            absTarget !== wikiRootResolved &&
            !absTarget.startsWith(wikiRootResolved + path.sep)
          ) {
            return fullMatch;
          }

          const relNoExt = path
            .relative(wikiRootResolved, absTarget)
            .replace(/\\/g, '/')
            .replace(/\.(md|mdx)$/i, '');
          const route = wikiRelToRoute(relNoExt);
          return `[${label}](${route}${hashPart}${titleSuffix})`;
        }
      );
    })
    .join('');
}

function rewriteBlogLinks(content, srcBlogFile) {
  const lines = content.split(/\r?\n/);
  const output = [];
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;

  for (const line of lines) {
    const trimmed = line.trimStart();
    const fenceMatch = trimmed.match(/^(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (!inFence) {
        inFence = true;
        fenceChar = marker[0];
        fenceLen = marker.length;
        output.push(line);
        continue;
      }
      if (
        marker[0] === fenceChar &&
        marker.length >= fenceLen &&
        trimmed.slice(marker.length).trim() === ''
      ) {
        inFence = false;
        output.push(line);
        continue;
      }
    }

    output.push(inFence ? line : rewriteBlogLine(line, srcBlogFile));
  }

  return output.join('\n');
}

function copyTree(srcDir, destDir, options = {}) {
  const {skipReadme = false, transformMarkdown = null} = options;
  fs.mkdirSync(destDir, {recursive: true});
  let mdCount = 0;
  let assetCount = 0;

  for (const entry of fs.readdirSync(srcDir, {withFileTypes: true})) {
    if (IGNORED_FILES.has(entry.name)) continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);

    if (entry.isDirectory()) {
      const counts = copyTree(srcPath, destPath, options);
      mdCount += counts.mdCount;
      assetCount += counts.assetCount;
      continue;
    }

    if (skipReadme && entry.name.toLowerCase() === 'readme.md') {
      continue;
    }

    if (/\.(md|mdx)$/i.test(entry.name)) {
      let text = fs.readFileSync(srcPath, 'utf8');
      if (transformMarkdown) {
        text = transformMarkdown(text, srcPath);
      }
      fs.writeFileSync(destPath, text, 'utf8');
      mdCount += 1;
    } else {
      fs.copyFileSync(srcPath, destPath);
      assetCount += 1;
    }
  }

  return {mdCount, assetCount};
}

function walkMarkdown(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdown(full));
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      results.push(full);
    }
  }
  return results.sort();
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return {meta: {}, body: content};
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) {
      meta[kv[1]] = kv[2].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  return {meta, body: content.slice(match[0].length)};
}

function toBlogUrl(filePath, meta) {
  if (meta.slug) {
    return `${BASE_URL}/blog/${meta.slug.replace(/^\/+/, '')}`;
  }
  const rel = path.relative(DEST_BLOG_DIR, filePath).replace(/\\/g, '/');
  const clean = rel
    .replace(/\/index\.(md|mdx)$/i, '')
    .replace(/\.(md|mdx)$/i, '')
    .replace(/^\d{4}-\d{2}-\d{2}-/, '');
  return `${BASE_URL}/blog/${clean}`;
}

function generateLlmsFiles() {
  const docFiles = walkMarkdown(DEST_DOCS_DIR);
  const blogFiles = walkMarkdown(DEST_BLOG_DIR);

  const indexLines = [
    '# DLPR-Fundamental Knowledge Bank (DLPR-Wiki)',
    '',
    '> Robotics, Autonomous Driving & Vision Research Wiki and Engineering Blog.',
    '> Source repository: https://github.com/DLPR-Fundamental/DLPR-Wiki',
    '',
    '## Wiki Documents',
    '',
  ];

  const fullChunks = [
    '# DLPR-Fundamental — Full Knowledge Corpus for AI Agents',
    '',
    `Generated at: ${new Date().toISOString()}`,
    '',
  ];

  for (const file of docFiles) {
    const raw = fs.readFileSync(file, 'utf8');
    const {meta, body} = parseFrontmatter(raw);
    const relNoExt = path
      .relative(DEST_DOCS_DIR, file)
      .replace(/\\/g, '/')
      .replace(/\.(md|mdx)$/i, '');
    const url = `${BASE_URL}${wikiRelToRoute(relNoExt)}`;
    const title = meta.title || relNoExt;
    const statusTag = meta.status ? ` [${meta.status}]` : '';
    const desc = meta.description ? `: ${meta.description}` : '';

    indexLines.push(`- [${title}](${url})${statusTag}${desc}`);
    fullChunks.push(
      `---\n## ${title}\n- Source: \`wiki/${relNoExt}.md\`\n- URL: ${url}\n- Status: ${meta.status || 'unknown'} (verified: ${meta.last_verified || 'n/a'})\n`
    );
    fullChunks.push(body.trim(), '');
  }

  if (blogFiles.length > 0) {
    indexLines.push('', '## Engineering Blog', '');
    for (const file of blogFiles) {
      const raw = fs.readFileSync(file, 'utf8');
      const {meta, body} = parseFrontmatter(raw);
      const rel = path.relative(DEST_BLOG_DIR, file).replace(/\\/g, '/');
      const url = toBlogUrl(file, meta);
      const title = meta.title || rel;
      const desc = meta.description ? `: ${meta.description}` : '';

      indexLines.push(`- [${title}](${url})${desc}`);
      fullChunks.push(
        `---\n## [Blog] ${title}\n- Source: \`blog/${rel}\`\n- URL: ${url}\n`
      );
      fullChunks.push(body.trim(), '');
    }
  }

  fs.mkdirSync(STATIC_DIR, {recursive: true});
  fs.writeFileSync(path.join(STATIC_DIR, 'llms.txt'), `${indexLines.join('\n')}\n`, 'utf8');
  fs.writeFileSync(path.join(STATIC_DIR, 'llms-full.txt'), `${fullChunks.join('\n')}\n`, 'utf8');

  return {docCount: docFiles.length, blogCount: blogFiles.length};
}

fs.rmSync(DEST_DOCS_DIR, {recursive: true, force: true});
fs.rmSync(DEST_BLOG_DIR, {recursive: true, force: true});

const wikiCounts = copyTree(SRC_WIKI_DIR, DEST_DOCS_DIR);
const blogCounts = copyTree(SRC_BLOG_DIR, DEST_BLOG_DIR, {
  skipReadme: true,
  transformMarkdown: rewriteBlogLinks,
});
const llmsCounts = generateLlmsFiles();

console.log(
  `[sync-content] Synced ${wikiCounts.mdCount} wiki docs (${wikiCounts.assetCount} assets), ` +
    `${blogCounts.mdCount} blog posts (${blogCounts.assetCount} non-md files) from ${WIKI_REPO_ROOT}.`
);
console.log(
  `[sync-content] Generated static/llms.txt & llms-full.txt (${llmsCounts.docCount} docs, ${llmsCounts.blogCount} posts).`
);
