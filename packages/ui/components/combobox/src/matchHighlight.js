import { normalize } from '../../input-suggestions/src/normalize.js';

/** Name of the highlight of the text that matches the search, for `::highlight()`. */
export const MATCH_HIGHLIGHT = 'dile-combobox-match';

/**
 * The options are light DOM of the app, so the style goes in the root that contains them: the styles of the
 * combobox don't reach their text. The custom properties are inherited from the combobox.
 */
const matchStyles = `
  ::highlight(${MATCH_HIGHLIGHT}) {
    background-color: var(--dile-combobox-match-background-color, rgba(102, 170, 255, 0.35));
    color: var(--dile-combobox-match-color, inherit);
  }
`;

const styledRoots = new WeakSet();
let sheet;

export const supportsMatchHighlight = () => typeof CSS !== 'undefined' && 'highlights' in CSS && typeof Highlight !== 'undefined';

/** The highlight shared by all the comboboxes of the page: each one adds and removes its own ranges. */
function sharedHighlight() {
  let highlight = CSS.highlights.get(MATCH_HIGHLIGHT);
  if (!highlight) {
    highlight = new Highlight();
    CSS.highlights.set(MATCH_HIGHLIGHT, highlight);
  }
  return highlight;
}

function addStyles(root) {
  if (styledRoots.has(root) || !root.adoptedStyleSheets) {
    return;
  }
  styledRoots.add(root);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(matchStyles);
  }
  root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
}

/**
 * The text without case and accents, and for each of its characters the position of the original one: a character
 * can change its length when normalized.
 */
function normalizeWithPositions(text) {
  let normalized = '';
  const positions = [];
  let index = 0;
  for (const char of text) {
    const piece = normalize(char);
    normalized += piece;
    for (let i = 0; i < piece.length; i++) {
      positions.push(index);
    }
    index += char.length;
  }
  positions.push(index);
  return { normalized, positions };
}

/** Text nodes of an element, also the ones inside the elements of its content. */
function textNodes(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    nodes.push(walker.currentNode);
  }
  return nodes;
}

/** Ranges of every word in the text of the options. The words are already normalized. */
export function matchRanges(options, words) {
  const ranges = [];
  for (const option of options) {
    for (const node of textNodes(option)) {
      const { normalized, positions } = normalizeWithPositions(node.data);
      for (const word of words) {
        let from = normalized.indexOf(word);
        while (from !== -1) {
          const range = new Range();
          range.setStart(node, positions[from]);
          range.setEnd(node, positions[from + word.length]);
          ranges.push(range);
          from = normalized.indexOf(word, from + word.length);
        }
      }
    }
  }
  return ranges;
}

/** Replaces the ranges of one combobox in the shared highlight. Returns the ones to remove next time. */
export function setMatchRanges(previous, options, words) {
  if (!supportsMatchHighlight()) {
    return [];
  }
  const highlight = sharedHighlight();
  previous.forEach((range) => highlight.delete(range));
  const ranges = words.length ? matchRanges(options, words) : [];
  for (const range of ranges) {
    addStyles(range.startContainer.getRootNode());
    highlight.add(range);
  }
  return ranges;
}
