import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { relative, resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSections } from '../site/search-core.mjs';
import { catalogue, fields, overview, page, reader } from '../site/templates.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const libraryDir = resolve(root, 'knowledge-library');
const contentDir = resolve(libraryDir, 'content');
const outputDir = resolve(root, 'dist');
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const files = new Map();
const themeRules = [];

const previewDir = resolve(root, 'site', 'previews');
const previews = (await readdir(previewDir)).filter((name) => name.endsWith('.png'));
for (const name of previews) files.set(`assets/previews/${name}`, { source: resolve(previewDir, name) });
const libraryPreview = { preview: 'assets/previews/library.png', previewAlt: 'Crux. Understand more. Read less.' };

// A chapter's opening paragraph describes it, trimmed at a word to suit search results and link previews.
function summarize(header, fallback) {
  const lead = header.match(/<p class="lead">([\s\S]*?)<\/p>/)?.[1];
  if (!lead) return fallback;
  const text = lead.replace(/<[^>]*>/g, '')
    .replace(/&(lt|gt|quot|#39|nbsp);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ' })[name])
    .replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();
  if (text.length <= 200) return text;
  return text.slice(0, 200).replace(/\s+\S*$/, '').replace(/[\s,;:.–—-]+$/, '') + '…';
}

const bookDirs = (await readdir(contentDir, { withFileTypes: true }))
  .filter((entry) => entry.isDirectory() && slugPattern.test(entry.name))
  .map((entry) => entry.name).sort();

const books = [];
const libraryPositions = new Set();
for (const slug of bookDirs) {
  const bookDir = resolve(contentDir, slug);
  const metadata = JSON.parse(await readFile(resolve(bookDir, 'book.json'), 'utf8'));
  const { libraryOrder } = metadata;
  if (!Number.isSafeInteger(libraryOrder) || libraryOrder < 1 || libraryPositions.has(libraryOrder)) {
    throw new Error(`Invalid libraryOrder for ${slug}. Use a unique positive integer, continuing the sequence for each new book.`);
  }
  libraryPositions.add(libraryOrder);
  if (!fields.includes(metadata.field)) {
    throw new Error(`Invalid field for ${slug}. Add "field" to its book.json, using the closest of: ${fields.join(', ')}.`);
  }
  const book = { ...metadata, slug, chapters: [] };
  const bookPath = `books/${slug}`;
  const sources = await readdir(bookDir);
  const chapterStyles = sources.includes('figures.css') ? '../figures.css' : undefined;
  if (chapterStyles) {
    files.set(`${bookPath}/figures.css`, { source: resolve(bookDir, 'figures.css') });
  }
  if (sources.includes('figures.mjs')) {
    files.set(`${bookPath}/figures.js`, { source: resolve(bookDir, 'figures.mjs') });
  }
  if (book.theme) {
    const tokens = ['accent', 'cover', 'support', 'tint'];
    if (book.theme.heading) tokens.push('heading');
    const colors = tokens.map((name) => {
      const pair = book.theme[name];
      if (!Array.isArray(pair) || pair.length !== 2 || !pair.every((value) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value))) {
        throw new Error(`Invalid ${name} colors in ${slug}`);
      }
      return `  --book-${name}: light-dark(${pair.join(', ')});`;
    });
    themeRules.push(`[data-book="${slug}"] {\n${colors.join('\n')}\n}`);
  }

  for (const chapter of metadata.chapters) {
    if (!slugPattern.test(chapter.slug)) throw new Error(`Invalid chapter slug in ${slug}`);
    const chapterPath = `${bookPath}/${chapter.slug}`;
    const outputPage = `${chapterPath}/index.html`;
    if (files.has(outputPage)) throw new Error(`Duplicate chapter path ${chapterPath}`);

    const markup = await readFile(resolve(bookDir, `${chapter.slug}.html`), 'utf8');
    // The build accepts reviewed fragments. The page policy also blocks inline scripts and external resources.
    if (/<(?:script|iframe|object|embed|base|style|link)\b|\son\w+\s*=/i.test(markup)) {
      throw new Error(`Unsupported active markup in ${chapterPath}`);
    }
    const ids = [...markup.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id);
    if (new Set(ids).size !== ids.length) throw new Error(`Duplicate element IDs in ${chapterPath}`);
    const header = markup.match(/<header class="reading-title">[\s\S]*?<\/header>/)?.[0];
    const toc = markup.match(/<nav class="toc"[^>]*>[\s\S]*?<\/nav>/)?.[0];
    const credit = markup.match(/<footer class="chapter-source">[\s\S]*?<\/footer>/)?.[0] ?? '';
    if (!header || !ids.includes('chapter-heading')) throw new Error('Missing chapter heading in ' + chapterPath);
    const headings = [...(toc ?? markup).matchAll(toc
      ? /<a href="#([a-z0-9-]+)">([^<]+)<\/a>/g
      : /<h2 id="([a-z0-9-]+)">([^<]+)<\/h2>/g)]
      .map(([, id, label]) => ({ id, label }));
    if (headings.some(({ id }) => !ids.includes(id))) throw new Error('Invalid section link in ' + chapterPath);
    const body = markup.replace(header, '').replace(toc ?? '', '').replace(credit, '');
    const words = body.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length;
    const entry = {
      ...chapter, markup: body, header, headings, credit,
      minutes: Number(header.match(/(\d+) minutes? to read/)?.[1] ?? Math.ceil(words / 200)),
      figures: [...markup.matchAll(/<figure[\s>]/g)].length,
    };
    book.chapters.push(entry);
    // Reserve chapter paths before rendering the rail from the complete book metadata.
    files.set(outputPage, {});
    if (chapter.interactive) {
      const source = resolve(bookDir, `${chapter.slug}.mjs`);
      files.set(`${chapterPath}/chapter.js`, { text: await readFile(source, 'utf8') });
    }
  }

  // The page's policy blocks data requests, so search loads its text as a script module.
  const searchData = book.chapters.map((chapter) => ({
    number: chapter.number, slug: chapter.slug, title: chapter.title,
    sections: readSections(chapter.header + chapter.markup, chapter.headings.map(({ id }) => id))
      .map(({ id, blocks }) => [chapter.headings.find((heading) => heading.id === id)?.label
        .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&') ?? '', blocks]),
  }));
  files.set(`${bookPath}/search-data.js`, { text: `export default ${JSON.stringify(searchData)};\n` });

  // A book without its own image shares the library's.
  const sharing = previews.includes(`${slug}.png`)
    ? { preview: `assets/previews/${slug}.png`, previewAlt: `${book.title}, a Crux study guide to the book by ${book.author}` }
    : libraryPreview;

  for (const chapter of book.chapters) {
    files.set(`${bookPath}/${chapter.slug}/index.html`, { text: page({
      title: `${chapter.title} · Crux`, shareTitle: `${chapter.title} · ${book.title}`,
      description: summarize(chapter.header, book.description), path: `${bookPath}/${chapter.slug}/`, ...sharing,
      root: '../../../', view: 'reader', book: slug,
      main: reader(book, chapter), script: chapter.interactive ? './chapter.js' : undefined, chapterStyles,
    }) });
  }
  files.set(`${bookPath}/index.html`, { text: page({
    title: `${book.title} · Crux`, shareTitle: book.title, description: book.description, path: `${bookPath}/`, ...sharing,
    root: '../../', main: overview(book), view: 'overview', book: slug,
  }) });
  books.push(book);
}

books.sort((first, second) => first.libraryOrder - second.libraryOrder);
files.set('index.html', { text: page({
  title: 'Crux - Understand more. Read less.',
  description: 'Condensed, standalone versions of books on a wide range of subjects, with clear explanations, examples, diagrams and interactive visualisations.',
  ...libraryPreview, root: './', main: catalogue(books),
}) });
files.set('assets/reader.css', { source: resolve(root, 'site', 'reader.css') });
files.set('assets/books.css', { text: themeRules.join('\n\n') + '\n' });
files.set('assets/figures.css', { source: resolve(root, 'site', 'figures.css') });
files.set('assets/interactive-figures.css', { source: resolve(root, 'site', 'interactive-figures.css') });
for (const name of ['favicon.png', 'apple-touch-icon.png']) {
  files.set(`assets/icons/${name}`, { source: resolve(root, 'site', 'icons', name) });
}
files.set('assets/theme.js', { source: resolve(root, 'site', 'theme.js') });
files.set('assets/search.js', { source: resolve(root, 'site', 'search.mjs') });
files.set('assets/search-core.js', { source: resolve(root, 'site', 'search-core.mjs') });
files.set('assets/diagram-viewer.js', { source: resolve(root, 'site', 'diagram-viewer.mjs') });
for (const name of ['book-and-clock-light.webp', 'book-and-clock-dark.webp']) {
  files.set(`assets/about/${name}`, { source: resolve(libraryDir, 'assets', 'about', name) });
}
for (const name of ['bricolage.woff2', 'source-serif.woff2', 'source-serif-italic.woff2', 'bricolage-ofl.txt', 'source-serif-ofl.txt']) {
  files.set(`assets/fonts/${name}`, { source: resolve(libraryDir, 'assets', 'fonts', name) });
}
// Python's Windows MIME database can serve .mjs as text/plain. Browsers accept .js as a module.
files.set('assets/diagram.js', { source: resolve(root, 'site', 'diagram.mjs') });
files.set('assets/figure-tools.js', { source: resolve(root, 'site', 'figure-tools.mjs') });
files.set('assets/shader-runtime.js', { source: resolve(root, 'site', 'shader-runtime.mjs') });

// A stale chapter or an unrelated file in the output must not be served with a new build.
const outputEntries = await readdir(outputDir, { recursive: true, withFileTypes: true }).catch((error) => {
  if (error.code === 'ENOENT') return [];
  throw error;
});
for (const entry of outputEntries) {
  const name = relative(outputDir, resolve(entry.parentPath, entry.name)).split(sep).join('/');
  if (!entry.isDirectory() && (!entry.isFile() || !files.has(name))) {
    throw new Error(`Unexpected output file dist/${name}. Use an empty dist directory when the page list changes.`);
  }
}

for (const [name, file] of files) {
  const destination = resolve(outputDir, name);
  await mkdir(dirname(destination), { recursive: true });
  if (file.source) await copyFile(file.source, destination);
  else await writeFile(destination, file.text, 'utf8');
}
console.log(`Built ${books.length} book(s) and ${books.reduce((count, book) => count + book.chapters.length, 0)} chapter(s) in dist/.`);
