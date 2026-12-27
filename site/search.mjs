import { countWords, createMatcher, readBlocks, suggest } from './search-core.js';

const dialog = document.getElementById('book-search');
const input = document.getElementById('search-input');
const status = document.getElementById('search-status');
const results = document.getElementById('search-results');
const bookUrl = new URL(dialog.dataset.base, location.href);
const parameters = new URLSearchParams(location.search);
const shownPerChapter = 3;

// This module runs before the chapter's figures draw, so the page still matches the text the build read.
const article = document.querySelector('.reading');
const blocks = article ? readBlocks(article.querySelectorAll('.reading-title, .chapter-text')) : [];
const currentSlug = article ? location.pathname.split('/').filter(Boolean).at(-1) : undefined;

let loading;
let words;
function loadBook() {
  loading ??= import(new URL('search-data.js', bookUrl).href).then(({ default: chapters }) => chapters);
  // Let the next attempt try again after a failed download.
  loading.catch(() => { loading = undefined; });
  return loading;
}

const plural = (count, noun) => `${count.toLocaleString('en')} ${noun}${count === 1 ? '' : noun.endsWith('ch') ? 'es' : 's'}`;

function element(tag, className, ...content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.append(...content);
  return node;
}

function findInBook(chapters, query) {
  const match = createMatcher(query);
  if (!match) return [];
  return chapters.map((chapter) => {
    const found = [];
    let count = 0;
    for (const [section, texts] of chapter.sections) {
      for (const text of texts) {
        const ranges = match(text);
        if (ranges.length) found.push({ section, text, ranges, first: count });
        count += ranges.length;
      }
    }
    return { chapter, found, count };
  }).filter(({ count }) => count);
}

// Shows the words around the first match, with every match in that stretch marked.
function excerpt(text, ranges) {
  let start = Math.max(0, ranges[0][0] - 50);
  let end = Math.min(text.length, ranges[0][1] + 100);
  if (start) start = Math.min(text.indexOf(' ', start) + 1 || start, ranges[0][0]);
  if (end < text.length) end = Math.max(text.lastIndexOf(' ', end), ranges[0][1]);
  const parts = [start ? '…' : ''];
  let position = start;
  for (const [from, to] of ranges) {
    if (to > end) break;
    parts.push(text.slice(position, from), element('mark', '', text.slice(from, to)));
    position = to;
  }
  parts.push(text.slice(position, end), end < text.length ? '…' : '');
  return parts;
}

function matchUrl(slug, query, index) {
  const url = new URL(`${slug}/`, bookUrl);
  url.searchParams.set('find', query);
  url.searchParams.set('match', index + 1);
  return url.href;
}

function resultLink(query, { chapter }, { section, text, ranges, first }) {
  const link = element('a', 'search-result');
  link.href = matchUrl(chapter.slug, query, first);
  if (section) link.append(element('small', '', section));
  link.append(element('span', '', ...excerpt(text, ranges)));
  link.addEventListener('click', (event) => {
    if (chapter.slug !== currentSlug || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.close();
    showMatches(query, first);
  });
  return link;
}

function showResults(query, groups) {
  results.replaceChildren(...groups.map((group) => {
    const { chapter, found, count } = group;
    const heading = element('h3', '', element('span', '', `${chapter.number}. ${chapter.title}`), element('small', '', plural(count, 'match')));
    const links = found.map((item) => resultLink(query, group, item));
    const section = element('section', 'search-chapter', heading, ...links.slice(0, shownPerChapter));
    if (links.length > shownPerChapter) {
      const more = element('button', 'search-more', `Show ${links.length - shownPerChapter} more`);
      more.type = 'button';
      more.addEventListener('click', () => {
        more.replaceWith(...links.slice(shownPerChapter));
        links[shownPerChapter].focus();
      });
      section.append(more);
    }
    return section;
  }));
  results.scrollTop = 0;
}

const summary = (groups) => `${plural(groups.reduce((total, { count }) => total + count, 0), 'match')} in ${plural(groups.length, 'chapter')}`;

function showSearching() {
  // Keep the same spinner between keystrokes, so it turns smoothly.
  if (status.querySelector('.search-spinner')) return;
  const spinner = element('span', 'search-spinner');
  spinner.setAttribute('aria-hidden', 'true');
  status.replaceChildren(spinner, 'Searching…');
}

const correctionDelay = 350;
const noMatchDelay = 500;
let searchTimer;
let latestSearch = 0;
let searchedText;
async function search() {
  clearTimeout(searchTimer);
  latestSearch += 1;
  const current = latestSearch;
  const query = input.value.trim();
  searchedText = query;
  if (!createMatcher(query)) {
    results.replaceChildren();
    status.textContent = query ? 'Type at least two letters.' : '';
    return;
  }
  let chapters;
  showSearching();
  try {
    chapters = await loadBook();
  } catch {
    if (current === latestSearch) status.textContent = 'Search could not load. Check your connection and try again.';
    return;
  }
  if (current !== latestSearch) return;
  const groups = findInBook(chapters, query);
  showResults(query, groups);
  if (groups.length) {
    status.textContent = summary(groups);
    return;
  }
  // Wait for a pause, so that a half-typed word is not corrected or reported as missing.
  searchTimer = setTimeout(() => {
    words ??= countWords(chapters.flatMap(({ sections }) => sections.flatMap(([, texts]) => texts)));
    const suggestion = suggest(query, words);
    const suggested = suggestion ? findInBook(chapters, suggestion) : [];
    if (!suggested.length) {
      searchTimer = setTimeout(() => { status.textContent = `No matches for “${query}”.`; }, noMatchDelay - correctionDelay);
      return;
    }
    const accept = element('button', 'search-suggestion', suggestion);
    accept.type = 'button';
    accept.addEventListener('click', () => {
      input.value = suggestion;
      input.focus();
      search();
    });
    status.replaceChildren(`No matches for “${query}”. Did you mean `, accept, `? ${summary(suggested)}.`);
    showResults(suggestion, suggested);
  }, correctionDelay);
}

function openSearch() {
  if (dialog.open) return;
  const opener = [...document.querySelectorAll('[data-search-open]')].find((button) => button.offsetParent);
  const { right = 0, top = 0 } = opener?.getBoundingClientRect() ?? {};
  // Sit beside the icon on wide screens. The stylesheet centres the panel on narrow ones.
  dialog.style.setProperty('--search-left', `${Math.max(16, Math.min(right + 14, innerWidth - 656))}px`);
  dialog.style.setProperty('--search-top', `${Math.max(80, Math.min(top, innerHeight * .35))}px`);
  dialog.showModal();
  input.select();
  loadBook().catch(() => {});
}

for (const button of document.querySelectorAll('[data-search-open]')) {
  button.hidden = false;
  button.addEventListener('click', openSearch);
}
document.getElementById('search-clear').addEventListener('click', () => {
  input.value = '';
  input.focus();
  search();
});
dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close();
});
input.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(search, 100);
});
dialog.addEventListener('keydown', (event) => {
  const links = [...results.querySelectorAll('.search-result, .search-more')];
  const position = links.indexOf(document.activeElement);
  if (event.key === 'Escape' && !event.isComposing) {
    // A search field uses the first Escape to clear itself.
    event.preventDefault();
    dialog.close();
  } else if (event.key === 'Enter' && event.target === input && !event.isComposing) {
    event.preventDefault();
    // A quick Enter must not open a result for the text before the last keystroke.
    const ready = searchedText === input.value.trim() ? Promise.resolve() : search();
    ready.then(() => results.querySelector('.search-result')?.click());
  } else if (event.key === 'ArrowDown' && links[position + 1]) {
    event.preventDefault();
    links[position + 1].focus();
  } else if (event.key === 'ArrowUp' && position >= 0) {
    event.preventDefault();
    (links[position - 1] ?? input).focus();
  }
});
document.addEventListener('keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')
      || event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  openSearch();
});

const bar = document.getElementById('match-bar');
const canHighlight = 'highlights' in CSS && typeof Highlight === 'function';
let shown;

function findOnPage(query) {
  const match = createMatcher(query);
  if (!match) return [];
  return blocks.flatMap(({ text, nodes, offsets }) => match(text).map(([start, end]) => {
    const range = new Range();
    // Figures may replace text after loading. Those matches keep their number but cannot be shown.
    if (!nodes[start].isConnected || !nodes[end - 1].isConnected
        || offsets[start] >= nodes[start].length || offsets[end - 1] >= nodes[end - 1].length) return range;
    range.setStart(nodes[start], offsets[start]);
    range.setEnd(nodes[end - 1], offsets[end - 1] + 1);
    return range;
  }));
}

function showCurrent() {
  const { query, ranges, index } = shown;
  document.getElementById('match-count').textContent = `${index + 1} of ${ranges.length}`;
  history.replaceState(history.state, '', matchUrl(currentSlug, query, index));
  const range = ranges[index];
  if (canHighlight) CSS.highlights.set('search-current', new Highlight(range));
  if (range.collapsed) return;
  // Bring a match inside a wide table or code block into view, then place its line comfortably below the top bar.
  range.startContainer.parentElement.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  scrollBy({ top: range.getBoundingClientRect().top - innerHeight * .36, behavior: 'instant' });
}

function hideMatches() {
  shown = undefined;
  bar.hidden = true;
  if (canHighlight) {
    CSS.highlights.delete('search-match');
    CSS.highlights.delete('search-current');
  }
  history.replaceState(history.state, '', location.pathname);
}

function showMatches(query, index) {
  const ranges = findOnPage(query);
  if (!ranges.length) return;
  shown = { query, ranges, index: Math.min(Math.max(index, 0), ranges.length - 1) };
  if (canHighlight) CSS.highlights.set('search-match', new Highlight(...ranges));
  document.getElementById('match-query').textContent = query;
  bar.hidden = false;
  showCurrent();
}

async function step(direction) {
  const { query, ranges, index } = shown;
  if (ranges[index + direction]) {
    shown.index += direction;
    showCurrent();
    return;
  }
  // Continue into the next chapter with a match, and around to the other end of the book.
  const groups = await loadBook().then((chapters) => findInBook(chapters, query), () => []);
  const position = groups.findIndex(({ chapter }) => chapter.slug === currentSlug);
  const next = groups.at((position + direction) % groups.length);
  if (!next || position < 0 || next.chapter.slug === currentSlug) {
    shown.index = direction > 0 ? 0 : ranges.length - 1;
    showCurrent();
    return;
  }
  location.assign(matchUrl(next.chapter.slug, query, direction > 0 ? 0 : next.count - 1));
}

if (bar) {
  document.getElementById('match-previous').addEventListener('click', () => step(-1));
  document.getElementById('match-next').addEventListener('click', () => step(1));
  document.getElementById('match-close').addEventListener('click', hideMatches);
  document.getElementById('match-query').addEventListener('click', () => {
    input.value = shown.query;
    openSearch();
    search();
  });
  const query = parameters.get('find');
  if (query) {
    input.value = query;
    // Wait for figures and fonts, which move the text.
    const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise((done) => { addEventListener('load', done, { once: true }); });
    Promise.all([loaded, document.fonts.ready]).then(() => showMatches(query, Number(parameters.get('match') ?? 1) - 1 || 0));
  }
}
