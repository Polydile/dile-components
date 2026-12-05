import { InputRule, inputRules, textblockTypeInputRule, wrappingInputRule } from "prosemirror-inputrules";
import { schema } from "prosemirror-markdown";

/**
 * Input rule that applies a mark to the text written between Markdown delimiters, like `**bold**`,
 * when the closing delimiter is typed. The delimiters are removed.
 * The regexp must have three groups: the text before the opening delimiter (it can be empty), the
 * opening delimiter plus the content, and the content. It must end with the closing delimiter.
 * @param {RegExp} regexp
 * @param {import('prosemirror-model').MarkType} markType
 */
export function markInputRule(regexp, markType) {
  return new InputRule(regexp, (state, match, start, end) => {
    const [full, prefix, , content] = match;
    const $start = state.doc.resolve(start);
    if (!$start.parent.type.allowsMarkType(markType)) {
      return null;
    }
    const openStart = start + prefix.length;
    const contentStart = start + full.indexOf(content, prefix.length);
    const contentEnd = contentStart + content.length;
    // Do not apply the mark over a code span or a link would be broken
    if (state.doc.rangeHasMark(contentStart, contentEnd, schema.marks.code) && markType != schema.marks.code) {
      return null;
    }
    const tr = state.tr;
    // The last character of the closing delimiter is being typed: it is not in the document
    tr.delete(contentEnd, end);
    tr.delete(openStart, contentStart);
    const markEnd = openStart + content.length;
    tr.addMark(openStart, markEnd, markType.create());
    tr.removeStoredMark(markType);
    return tr;
  }, { inCodeMark: false });
}

/**
 * Markdown input rules of the rich editor, each with the toolbar option that enables it:
 * `# ` to `###### ` (headings `h1` to `h6`), `* ` / `- ` / `+ ` (`unordered_list`), `1. ` (`ordered_list`),
 * `> ` (`blockquote`), three backticks (`code`), `**bold**` / `__bold__` (`bold`), `*italic*` / `_italic_`
 * (`italic`) and `` `code` `` (`code_mark`).
 * @param {Object<string, boolean>} [config] - Toolbar config: an option set to `false` disables its rules.
 * @returns {InputRule[]}
 */
export function markdownInputRules(config = {}) {
  const enabled = (name) => config[name] !== false;
  const rules = [];
  if (enabled('blockquote')) {
    rules.push(wrappingInputRule(/^\s*>\s$/, { nodeType: schema.nodes.blockquote, inCodeMark: false }));
  }
  if (enabled('ordered_list')) {
    rules.push(wrappingInputRule(/^(\d+)\.\s$/, {
      nodeType: schema.nodes.ordered_list,
      getAttrs: match => ({ order: +match[1], tight: true }),
      joinPredicate: (match, node) => node.childCount + node.attrs.order == +match[1],
      inCodeMark: false,
    }));
  }
  if (enabled('unordered_list')) {
    rules.push(wrappingInputRule(/^\s*([-+*])\s$/, {
      nodeType: schema.nodes.bullet_list,
      getAttrs: { tight: true },
      inCodeMark: false,
    }));
  }
  if (enabled('code')) {
    rules.push(textblockTypeInputRule(/^```$/, { nodeType: schema.nodes.code_block, inCodeMark: false }));
  }
  for (let level = 1; level <= 6; level++) {
    if (enabled(`h${level}`)) {
      // One rule per level, so a disabled level does not turn into another one
      rules.push(headingLevelRule(level));
    }
  }
  if (enabled('code_mark')) {
    rules.push(markInputRule(/(^|[^`])(`([^`]+))`$/, schema.marks.code));
  }
  if (enabled('bold')) {
    rules.push(markInputRule(/(^|[^*])(\*\*([^*\s](?:[^*]*[^*\s])?)\*)\*$/, schema.marks.strong));
    rules.push(markInputRule(/(^|[^_\w])(__([^_\s](?:[^_]*[^_\s])?)_)_$/, schema.marks.strong));
  }
  if (enabled('italic')) {
    rules.push(markInputRule(/(^|[^*])(\*([^*\s](?:[^*]*[^*\s])?))\*$/, schema.marks.em));
    rules.push(markInputRule(/(^|[^_\w])(_([^_\s](?:[^_]*[^_\s])?))_$/, schema.marks.em));
  }
  return rules;
}

/**
 * Input rule for one heading level: `#` repeated `level` times and a space.
 * @param {number} level
 */
function headingLevelRule(level) {
  return textblockTypeInputRule(new RegExp(`^#{${level}}\\s$`), {
    nodeType: schema.nodes.heading,
    getAttrs: { level },
    inCodeMark: false,
  });
}

/**
 * Plugin with the Markdown input rules enabled by the toolbar config. `Backspace` right after a rule
 * undoes it (`undoInputRule`, bound by the editor keymap).
 * @param {Object<string, boolean>} [config] - Toolbar config.
 */
export const markdownInputRulesPlugin = (config) => inputRules({ rules: markdownInputRules(config) });
