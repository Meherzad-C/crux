export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

// Link previews need absolute addresses.
const siteUrl = 'https://meherzad-c.github.io/crux/';

const searchIcon = '<svg class="search-icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="m12.7 12.7 4.3 4.3"/></svg>';

function searchPanel(view) {
  return `<dialog class="book-search" id="book-search" aria-label="Search this book" data-base="${view === 'reader' ? '../' : './'}">
    <div class="search-field">
      ${searchIcon}
      <input type="search" id="search-input" placeholder="Search this book" aria-label="Search this book" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search">
      <button type="button" class="panel-button close-button" id="search-clear" aria-label="Clear search text" title="Clear"></button>
    </div>
    <p class="search-status" id="search-status" aria-live="polite"></p>
    <div class="search-results" id="search-results"></div>
  </dialog>${view === 'reader' ? `
  <div class="match-bar" id="match-bar" role="group" aria-label="Search matches" hidden>
    <button type="button" class="match-query" id="match-query" title="Back to results"></button>
    <span class="match-count" id="match-count" aria-live="polite"></span>
    <button type="button" class="panel-button previous-button" id="match-previous" aria-label="Previous match"></button>
    <button type="button" class="panel-button next-button" id="match-next" aria-label="Next match"></button>
    <button type="button" class="panel-button close-button" id="match-close" aria-label="Clear search"></button>
  </div>` : ''}`;
}

export function page({ title, shareTitle = title, description, path = '', preview, previewAlt, root, main, script, view = 'library', book, chapterStyles = `${root}assets/figures.css` }) {
  return `<!doctype html>
<html lang="en" data-view="${view}"${book ? ` data-book="${escapeHtml(book)}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <link rel="canonical" href="${siteUrl}${path}">
  <meta property="og:site_name" content="Crux">
  <meta property="og:type" content="${view === 'reader' ? 'article' : 'website'}">
  <meta property="og:title" content="${escapeHtml(shareTitle)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${siteUrl}${path}">
  <meta property="og:image" content="${siteUrl}${preview}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escapeHtml(previewAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="96x96" href="${root}assets/icons/favicon.png">
  <link rel="apple-touch-icon" href="${root}assets/icons/apple-touch-icon.png">
  <script src="${root}assets/theme.js?v=6"></script>
  <link rel="stylesheet" href="${root}assets/reader.css?v=17">
  <link rel="stylesheet" href="${root}assets/books.css">
  ${view === 'reader' ? `<link rel="stylesheet" href="${chapterStyles}">` : ''}
  ${view !== 'library' ? `<script type="module" src="${root}assets/search.js?v=2"></script>` : ''}
  ${view === 'reader' ? `<script type="module" src="${root}assets/diagram-viewer.js?v=2"></script>` : ''}
  ${script ? `<script type="module" src="${script}"></script>` : ''}
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <a class="wordmark" href="${root}" aria-label="Crux library">Crux</a>
    <div class="topbar-end">
      ${view === 'library' ? '<a href="#about">About</a>' : `<a href="${root}#library">Library</a>`}
      <button type="button" class="theme-toggle" id="theme-toggle" role="switch" aria-label="Dark mode" aria-checked="false" hidden>
        <span class="theme-track" aria-hidden="true"><span class="theme-icon">☀︎</span><span class="theme-icon">☾</span></span>
      </button>
    </div>
  </header>
  ${main}
  ${view !== 'library' ? searchPanel(view) : ''}
  <div class="opening-wash" id="opening-wash" aria-hidden="true"></div>
</body>
</html>
`;
}

// The library shows one shelf per field, in this order. A field without books is left out.
export const fields = ['Computer Science', 'Engineering', 'Science', 'Business and Finance', 'Skills and Hobbies'];

export function catalogue(books) {
  const card = (book) => {
    const firstChapter = book.chapters[0];
    const chapterPath = firstChapter ? `${firstChapter.slug}/` : '';
    return `
        <li>
          <a class="placard" data-book="${escapeHtml(book.slug)}" href="books/${book.slug}/${chapterPath}"${firstChapter ? ' data-open-book' : ''}>
            <span class="cover-subject">${escapeHtml(book.subject)}</span>
            <span class="cover-title">${escapeHtml(book.title)}</span>
            <span class="cover-byline">${escapeHtml(book.author)}</span>
          </a>
        </li>`;
  };
  const shelves = fields.map((field) => {
    const cards = books.filter((book) => book.field === field).map(card).join('');
    const id = field.toLowerCase().replaceAll(' ', '-');
    return cards && `
        <section class="field-shelf" id="${id}" aria-labelledby="${id}-heading">
          <h2 id="${id}-heading">${escapeHtml(field)}</h2>
          <ul class="bookshelf">${cards}
          </ul>
        </section>`;
  }).join('');

  return `<main id="main">
    <section id="library" class="shelf" aria-labelledby="library-heading">
      <h1 id="library-heading">Library</h1>
      <p>Understand more. Read less.</p>
      <div class="shelf-display">
        <div class="library-geometry" aria-hidden="true"></div>
${shelves}
      </div>
    </section>
    <section id="about" class="about" aria-labelledby="about-heading">
      <h2 id="about-heading">About</h2>
      <div class="about-copy">
        <p>I've always enjoyed learning new things, but finding the time to read hundreds of pages on a single subject isn't always practical. This website started as a personal effort to make learning more manageable, and I decided to share it with others who might feel the same way.</p>
        <p>Here, you'll find condensed, standalone versions of books covering a wide range of subjects and topics, with clear explanations, examples, illustrations and interactive visualisations. The aim is not simply to shorten books, but to preserve their essential knowledge in a more accessible form.</p>
        <p>Whether you're preparing for an interview, revisiting forgotten concepts, exploring an unfamiliar subject, or simply curious about how things work, this library is for you.</p>
        <p>The idea is simple: <strong>less time reading, without compromising on understanding.</strong></p>
      </div>
      <div class="about-art" role="img" aria-label="A clock marking a small window for reading leans against a book."></div>
    </section>
  </main>
  <footer class="library-footer">
    <p><strong><span aria-hidden="true">*</span> Disclaimer.</strong> Crux publishes independent study guides based on the books credited in each chapter. For the full treatment, see the original book.</p>
  </footer>`;
}

export function overview(book) {
  const edition = [book.edition, book.year].filter(Boolean).join(', ');
  const credit = [book.author, book.publisher, edition].filter(Boolean).map(escapeHtml).join(' · ');
  const chapters = book.chapters.map((chapter, index) => `
        ${chapter.part !== book.chapters[index - 1]?.part ? `<li class="part">${escapeHtml(chapter.part)}</li>` : ''}
        <li class="chapter-list-item">
          <a href="${chapter.slug}/" data-open-book>
            <span class="chapter-number">${chapter.number}</span>
            <span><strong>${escapeHtml(chapter.title)}</strong><small>${chapter.minutes} min read · ${chapter.figures} figures</small></span>
            <span class="direction" aria-hidden="true">→</span>
          </a>
        </li>`).join('');

  return `<main id="main" class="overview">
    <header class="book-hero">
      <p class="eyebrow">${escapeHtml(book.subject)}</p>
      <h1>${escapeHtml(book.title)}</h1>
      <p class="book-credit">${credit}</p>
      <p class="book-description">${escapeHtml(book.description)}</p>
      ${book.chapters.length ? `<div class="book-actions"><a class="start-reading" id="start-reading" href="${book.chapters[0].slug}/" data-open-book><span>Start reading</span> <span aria-hidden="true">→</span></a>
        <button type="button" class="search-book" data-search-open hidden>${searchIcon} Search this book</button></div>` : ''}
    </header>
    <section class="contents" aria-labelledby="contents-heading">
      <h2 id="contents-heading">Available chapters</h2>
      <ul class="chapter-list">${chapters}
      </ul>
    </section>
  </main>`;
}

function chapterPager(book, chapter) {
  const index = book.chapters.findIndex(({ slug }) => slug === chapter.slug);
  const link = (entry, rel, label) => (entry ? `
        <a class="pager-${rel}" rel="${rel}" href="../${entry.slug}/">
          <small>${label}</small><span>${entry.number}. ${escapeHtml(entry.title)}</span>
        </a>` : '');
  const links = link(book.chapters[index - 1], 'prev', '<span aria-hidden="true">←</span> Previous chapter')
    + link(book.chapters[index + 1], 'next', 'Next chapter <span aria-hidden="true">→</span>');
  return links && `<nav class="chapter-pager" aria-label="Previous and next chapters">${links}
      </nav>`;
}

export function reader(book, chapter) {
  const sections = chapter.headings.map(({ id, label }) => `<li><a href="#${id}">${label}</a></li>`).join('');
  const chapters = book.chapters.map((entry, index) => {
    const current = chapter.slug === entry.slug;
    const active = current ? ' aria-current="page"' : '';
    const part = entry.part !== book.chapters[index - 1]?.part ? `<p class="rail-part">${escapeHtml(entry.part)}</p>` : '';
    const hasSections = current && Boolean(sections);
    return `<li>${part}
      <div class="chapter-row">
        <a class="chapter-link" href="${current ? '#chapter-heading' : `../${entry.slug}/`}"${active}>
          <small>Chapter ${entry.number}</small><span>${escapeHtml(entry.title)}</span>
        </a>
        ${hasSections ? '<button type="button" class="section-toggle" id="section-toggle" aria-label="Toggle chapter sections" aria-expanded="true" aria-controls="chapter-sections" hidden></button>' : ''}
      </div>
      ${hasSections ? `<ul class="section-list" id="chapter-sections">${sections}</ul>` : ''}
    </li>`;
  }).join('');

  return `<main id="main" class="book-layout">
    <div class="chapter-menu">
      <div class="menu-header">
        <button type="button" class="menu-toggle" id="menu-toggle" aria-label="Chapter menu" aria-expanded="true" aria-controls="chapter-rail" hidden></button>
        <p class="rail-title">Chapters</p>
        <button type="button" class="search-open" data-search-open aria-label="Search this book" title="Search this book" hidden>${searchIcon}</button>
      </div>
      <details class="chapter-rail" id="chapter-rail" open>
        <summary>Chapters</summary>
        <nav aria-label="Chapters">
          <ol class="chapter-index">${chapters}</ol>
        </nav>
      </details>
    </div>
    <article class="reading chapter" aria-labelledby="chapter-heading">
      <p class="book-label"><a href="../" title="Book overview">${escapeHtml(book.title)}</a></p>
      ${chapter.header}
      <hr>
      <div class="chapter-text">${chapter.markup}</div>
      ${chapterPager(book, chapter)}
      ${chapter.credit}
    </article>
  </main>`;
}
