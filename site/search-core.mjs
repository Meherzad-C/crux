// Text rules shared by the build, which writes each book's search data, and the page, which highlights matches.
// Both sides must split a chapter into the same blocks so that match numbers agree.
const inlineTags = new Set(['a', 'abbr', 'b', 'cite', 'code', 'em', 'i', 'kbd', 'mark', 'q', 's', 'samp', 'small', 'span', 'strong', 'sub', 'sup', 'u', 'var', 'wbr']);
const skippedTags = new Set(['button', 'canvas', 'input', 'label', 'option', 'output', 'script', 'select', 'style', 'svg', 'textarea']);
const skippedClasses = new Set(['diagram-hint', 'kick', 'meta']);
const voidTags = new Set(['br', 'hr', 'img', 'input', 'wbr']);

const isSkipped = (tag, classes) => skippedTags.has(tag) || classes.some((name) => skippedClasses.has(name));
// The chapter number sits in a span that the heading displays on its own line.
const isBlock = (tag, inMath, inTitle) => !inMath && (tag === 'span' ? inTitle : tag !== 'math' && !inlineTags.has(tag));

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0' };
function decode(text) {
  return text.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (entity, hex, decimal, name) => {
    if (hex || decimal) return String.fromCodePoint(Number.parseInt(hex ?? decimal, hex ? 16 : 10));
    if (!(name in entities)) throw new Error(`Search cannot read the entity ${entity}`);
    return entities[name];
  });
}

// Reads a chapter's HTML at build time. Returns [{ id, blocks }], split at the chapter's section headings.
export function readSections(html, sectionIds) {
  const sections = [{ id: '', blocks: [] }];
  let text = '';
  let skipping;
  let depth = 0;
  let inMath = false;
  let inTitle = false;
  const finishBlock = () => {
    const block = text.replace(/\s+/g, ' ').trim();
    if (block) sections.at(-1).blocks.push(block);
    text = '';
  };
  for (const [, tagName, attributes, content] of html.matchAll(/<(\/?[a-z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|([^<]+)/gi)) {
    if (content !== undefined) {
      if (!skipping) text += decode(content);
      continue;
    }
    const closing = tagName.startsWith('/');
    const tag = tagName.slice(closing ? 1 : 0).toLowerCase();
    const empty = voidTags.has(tag) || attributes.endsWith('/');
    if (skipping) {
      if (tag === skipping && !empty) depth += closing ? -1 : 1;
      if (!depth) skipping = undefined;
      continue;
    }
    if (isBlock(tag, inMath, inTitle)) finishBlock();
    if (closing) {
      if (tag === 'math') inMath = false;
      if (tag === 'h1') inTitle = false;
      continue;
    }
    if (tag === 'math') inMath = true;
    if (tag === 'h1') inTitle = true;
    const id = attributes.match(/\sid="([^"]+)"/)?.[1];
    if (id && sectionIds.includes(id)) sections.push({ id, blocks: [] });
    if (!empty && isSkipped(tag, attributes.match(/\sclass="([^"]*)"/)?.[1].split(/\s+/) ?? [])) {
      skipping = tag;
      depth = 1;
    }
  }
  finishBlock();
  return sections.filter(({ blocks }) => blocks.length);
}

// Reads the same blocks from the page. Each character keeps the text node and offset it came from.
export function readBlocks(containers) {
  const blocks = [];
  let block = { text: '', nodes: [], offsets: [] };
  const finishBlock = () => {
    if (block.text.endsWith(' ')) block.text = block.text.slice(0, -1);
    if (block.text) blocks.push(block);
    block = { text: '', nodes: [], offsets: [] };
  };
  const visit = (node, inMath, inTitle) => {
    if (node.nodeType === Node.TEXT_NODE) {
      for (let index = 0; index < node.data.length; index += 1) {
        const space = /\s/.test(node.data[index]);
        if (space && (!block.text || block.text.endsWith(' '))) continue;
        block.text += space ? ' ' : node.data[index];
        block.nodes.push(node);
        block.offsets.push(index);
      }
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const tag = node.localName;
    const separate = isBlock(tag, inMath, inTitle);
    if (separate) finishBlock();
    if (!isSkipped(tag, [...node.classList])) {
      for (const child of node.childNodes) visit(child, inMath || tag === 'math', inTitle || tag === 'h1');
    }
    if (separate) finishBlock();
  };
  for (const container of containers) visit(container, false, false);
  return blocks;
}

// Folds accents and curly quotes without changing the length, so positions still fit the original text.
const fold = (text) => text.replace(/[\u00c0-\u024f]/g, (character) => character.normalize('NFD')[0])
  .replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

const hyphens = '\\-\u2010\u2011\u2013';

// Matches from the start of a word, ignoring case, accents and hyphens: "btree" and "b tree" both find "B-tree".
export function createMatcher(query) {
  const words = fold(query).split(new RegExp(`[\\s${hyphens}]+`)).filter(Boolean);
  if (words.join('').length < 2) return undefined;
  const escape = (character) => character.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&');
  const pattern = words.map((word) => [...word].map(escape).join(`[${hyphens}]?`)).join(`[\\s${hyphens}]*`);
  const start = /^[\p{L}\p{N}]/u.test(words[0]) ? '(?<![\\p{L}\\p{N}])' : '';
  const expression = new RegExp(start + pattern, 'giu');
  return (text) => [...fold(text).matchAll(expression)].map((match) => [match.index, match.index + match[0].length]);
}

const wordExpression = new RegExp(`[\\p{L}\\p{N}]+(?:['${hyphens}][\\p{L}\\p{N}]+)*`, 'gu');
const wordKey = (word) => word.replace(new RegExp(`[${hyphens}]`, 'g'), '');

export function countWords(texts) {
  const words = new Map();
  const add = (word) => words.set(word, (words.get(word) ?? 0) + 1);
  for (const text of texts) {
    for (const [word] of fold(text).toLowerCase().matchAll(wordExpression)) {
      add(word);
      const parts = word.split(new RegExp(`[${hyphens}]`));
      if (parts.length > 1) parts.forEach(add);
    }
  }
  return words;
}

// Counts the letters to add, remove, change or swap, and gives up beyond the limit.
function editDistance(first, second, limit) {
  if (Math.abs(first.length - second.length) > limit) return Infinity;
  let beforePrevious;
  let previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let row = 1; row <= first.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= second.length; column += 1) {
      let cost = Math.min(previous[column] + 1, current[column - 1] + 1,
        previous[column - 1] + (first[row - 1] === second[column - 1] ? 0 : 1));
      if (row > 1 && column > 1 && first[row - 1] === second[column - 2] && first[row - 2] === second[column - 1]) {
        cost = Math.min(cost, beforePrevious[column - 2] + 1);
      }
      current.push(cost);
    }
    if (Math.min(...current) > limit) return Infinity;
    beforePrevious = previous;
    previous = current;
  }
  return previous[second.length];
}

// Replaces each word the book does not contain with the closest one it does. Returns undefined without a good match.
export function suggest(query, words) {
  let changed = false;
  const corrected = [];
  for (const [word] of fold(query).toLowerCase().matchAll(wordExpression)) {
    const key = wordKey(word);
    let known = false;
    let best;
    const limit = key.length < 4 ? 0 : key.length < 6 ? 1 : 2;
    for (const [candidate, count] of words) {
      const candidateKey = wordKey(candidate);
      if (candidateKey.startsWith(key)) {
        known = true;
        break;
      }
      if (candidateKey.length < 3 || !/\p{L}/u.test(candidate)) continue;
      const distance = editDistance(key, candidateKey, limit);
      const sameStart = key[0] === candidateKey[0];
      // Two mistakes and a different first letter is more likely another word than a typo.
      if (distance > limit || (distance > 1 && !sameStart)) continue;
      const score = [distance, sameStart ? 0 : 1, -count];
      const difference = best ? score.map((value, index) => value - best.score[index]).find(Boolean) ?? 0 : -1;
      if (difference < 0) best = { candidate, score };
    }
    if (!known && !best) return undefined;
    if (!known) changed = true;
    corrected.push(known ? word : best.candidate);
  }
  return changed ? corrected.join(' ') : undefined;
}
