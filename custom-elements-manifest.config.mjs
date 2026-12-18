// Shared configuration of @custom-elements-manifest/analyzer for every package.
// Each package runs it from its own folder (`npm run analyze`, also run by
// `prepublishOnly`), so the globs are relative to the package root and the
// manifest is written to `<package>/custom-elements.json`, which is not
// committed (see .gitignore).
//
// Known limits of the analyzer (not bugs of the components). Only work around
// them here if they start to matter:
// - Inheritance across packages is not resolved: utils/crud/editor subclasses
//   do not list the CSS custom properties and members of the `@dile/ui` class
//   they extend. Document those with JSDoc tags in the subclass (`@fires`...).
// - A subclass that overrides a property type keeps the parent's type (`icon`
//   on `DileCardSlide`: `string` from `DileCard` instead of `string|TemplateResult`).
// - The reactive `init` property of `DileHtmlTransform` cannot be hidden.
// - lib factories with two arrows (`(store) => (superclass) => class`) come out
//   as `function`, not `mixin`.

/**
 * Lit internal state is not public API, but the analyzer's Lit support reads
 * `static get properties()` without looking at `state: true`, so those
 * properties come out as public fields with an attribute. The same happens
 * with the `_name` properties the components use as private by convention.
 * This plugin marks both as private and removes their attributes.
 */
function litPrivateStatePlugin() {
  // module path -> class name -> Set of property names declared with `state: true`
  const stateProps = new Map();

  function ownerName(ts, node) {
    for (let n = node.parent; n; n = n.parent) {
      if ((ts.isClassDeclaration(n) || ts.isClassExpression(n)) && n.name) return n.name.getText();
      if ((ts.isVariableDeclaration(n) || ts.isFunctionDeclaration(n)) && n.name) return n.name.getText();
    }
    return null;
  }

  function isStateTrue(ts, node) {
    return ts.isPropertyAssignment(node)
      && node.initializer
      && ts.isObjectLiteralExpression(node.initializer)
      && node.initializer.properties.some(p => p.name?.getText() === 'state'
        && p.initializer?.kind === ts.SyntaxKind.TrueKeyword);
  }

  return {
    name: 'dile-lit-private-state',
    analyzePhase({ ts, node, moduleDoc }) {
      if (!isStateTrue(ts, node)) return;
      const owner = ownerName(ts, node);
      if (!owner) return;
      if (!stateProps.has(moduleDoc.path)) stateProps.set(moduleDoc.path, new Map());
      const byClass = stateProps.get(moduleDoc.path);
      if (!byClass.has(owner)) byClass.set(owner, new Set());
      byClass.get(owner).add(node.name.getText());
    },
    moduleLinkPhase({ moduleDoc }) {
      const byClass = stateProps.get(moduleDoc.path) ?? new Map();
      for (const decl of moduleDoc.declarations ?? []) {
        const states = byClass.get(decl.name) ?? new Set();
        const isPrivate = name => states.has(name) || name.startsWith('_');
        for (const member of decl.members ?? []) {
          if (isPrivate(member.name)) {
            if (member.privacy !== 'private') member.privacy = 'private';
            delete member.attribute;
            delete member.reflects;
          }
        }
        if (decl.attributes) {
          decl.attributes = decl.attributes.filter(attr => !attr.fieldName || !isPrivate(attr.fieldName));
          // Lit lowercases the default attribute name (`hashSelection` -> `hashselection`),
          // the analyzer keeps the property name as is.
          for (const attr of decl.attributes) attr.name = attr.name.toLowerCase();
        }
        for (const member of decl.members ?? []) {
          if (typeof member.attribute === 'string') member.attribute = member.attribute.toLowerCase();
        }
      }
    },
  };
}

/**
 * Reads the tags of a JSDoc comment: `@fires name - description`,
 * `@slot name - description`, `@cssprop [--name=default] - description`...
 * A tag goes on until the next tag or the end of the comment.
 */
function parseJsDocTags(text) {
  const lines = text
    .replace(/^\s*\/\*\*/, '')
    .replace(/\*\/\s*$/, '')
    .split('\n')
    .map(line => line.replace(/^\s*\* ?/, ''));
  const tags = [];
  let current = null;
  for (const line of lines) {
    const match = line.match(/^@(\w+)\s*(.*)$/);
    if (match) {
      current = { tag: match[1], text: match[2] };
      tags.push(current);
    } else if (current) {
      current.text += `\n${line}`;
    }
  }
  return tags.map(({ tag, text }) => {
    text = text.trim();
    // `[--name=default] - description` / `name - description` / `- description`
    const match = text.match(/^(?:\[([^\]=]+)(?:=([^\]]*))?\]|(--[^\s]+|[^\s-][^\s]*))?\s*(?:-\s+|-$)?([\s\S]*)$/);
    const name = (match?.[1] ?? match?.[3] ?? '').trim();
    const result = { tag, name, description: (match?.[4] ?? '').trim() };
    if (match?.[2] !== undefined) result.default = match[2].trim();
    return result;
  });
}

/**
 * The analyzer reads `@fires`, `@slot`, `@cssprop`, `@csspart`, `@prop` and `@attr` only above a
 * class declaration. Mixins (`export const DileX = (superclass) => class extends
 * superclass {...}`) get their description from their JSDoc, but not these
 * tags, so the events of a mixin come out without description, and its slots
 * and CSS custom properties are lost. This plugin applies them to the mixin;
 * the analyzer then copies them to every class that uses the mixin. It also
 * takes the description from that JSDoc when the analyzer leaves it empty, as it
 * does for mixins with a block body (`(superclass) => { return class ... }`).
 */
function mixinJsDocPlugin() {
  // module path -> declaration name -> { description, tags }
  const docsByModule = new Map();
  const kinds = {
    fires: 'events', event: 'events',
    slot: 'slots',
    cssprop: 'cssProperties', cssproperty: 'cssProperties',
    csspart: 'cssParts', part: 'cssParts',
    prop: 'members', property: 'members',
    attr: 'attributes', attribute: 'attributes',
  };

  return {
    name: 'dile-mixin-jsdoc',
    analyzePhase({ ts, node, moduleDoc }) {
      if (!ts.isVariableStatement(node) || !node.jsDoc?.length) return;
      const tags = node.jsDoc.flatMap(doc => parseJsDocTags(doc.getFullText()))
        .filter(tag => kinds[tag.tag]);
      const description = node.jsDoc
        .map(doc => (typeof doc.comment === 'string' ? doc.comment : '').trim())
        .filter(Boolean)
        .join('\n\n');
      if (!tags.length && !description) return;
      if (!docsByModule.has(moduleDoc.path)) docsByModule.set(moduleDoc.path, new Map());
      for (const declaration of node.declarationList.declarations) {
        docsByModule.get(moduleDoc.path).set(declaration.name.getText(), { description, tags });
      }
    },
    moduleLinkPhase({ moduleDoc }) {
      const byName = docsByModule.get(moduleDoc.path);
      if (!byName) return;
      for (const decl of moduleDoc.declarations ?? []) {
        if (decl.kind !== 'mixin' || !byName.has(decl.name)) continue;
        const { description: mixinDescription, tags } = byName.get(decl.name);
        if (!decl.description && mixinDescription) decl.description = mixinDescription;
        for (const { tag, name, description, default: def } of tags) {
          const list = (decl[kinds[tag]] ??= []);
          const item = list.find(existing => existing.name === name);
          const doc = { name, ...(description ? { description } : {}), ...(def !== undefined ? { default: def } : {}) };
          if (kinds[tag] === 'members') doc.kind = 'field';
          if (item) Object.assign(item, doc);
          else list.push(doc);
        }
      }
    },
  };
}

/**
 * The analyzer takes an event from `this.dispatchEvent(new CustomEvent(name, ...))`,
 * and when `name` is not a string literal it uses the text of the expression
 * (`eventName`, `theEvent`, a constant name) as the event name, or no name for a
 * template string. Those events are removed: components document the real names
 * with `@fires`.
 */
function computedEventNamesPlugin() {
  // module path -> texts of the non-literal event names
  const computedByModule = new Map();
  return {
    name: 'dile-computed-event-names',
    analyzePhase({ ts, node, moduleDoc }) {
      if (!ts.isNewExpression(node) || !['CustomEvent', 'Event'].includes(node.expression.getText())) return;
      const first = node.arguments?.[0];
      if (!first || ts.isStringLiteral(first) || ts.isNoSubstitutionTemplateLiteral(first)) return;
      if (!computedByModule.has(moduleDoc.path)) computedByModule.set(moduleDoc.path, new Set());
      computedByModule.get(moduleDoc.path).add(first.getText());
    },
    moduleLinkPhase({ moduleDoc }) {
      const computed = computedByModule.get(moduleDoc.path) ?? new Set();
      for (const decl of moduleDoc.declarations ?? []) {
        if (!decl.events) continue;
        decl.events = decl.events.filter(event => event.name && (event.description || !computed.has(event.name)));
      }
    },
  };
}

/**
 * A subclass can drop what it inherits but does not support, with
 * `@omitinherited <kind> <name>` in its class JSDoc: `kind` is `event`, `slot`,
 * `cssprop`, `csspart`, `attr` or `member`, and `name` can end in `*` to match a
 * prefix (`@omitinherited cssprop --dile-checkbox-*`). `default` is the default slot.
 * It runs after the analyzer copies the inherited items to the subclass.
 */
function omitInheritedPlugin() {
  // module path -> class name -> [{ kind, name }]
  const omitsByModule = new Map();
  const kinds = {
    event: ['events'], slot: ['slots'], cssprop: ['cssProperties'], csspart: ['cssParts'],
    attr: ['attributes'], member: ['members'],
  };
  const matches = (pattern, name) => pattern.endsWith('*')
    ? name.startsWith(pattern.slice(0, -1))
    : name === (pattern === 'default' ? '' : pattern);

  return {
    name: 'dile-omit-inherited',
    analyzePhase({ ts, node, moduleDoc }) {
      if (!ts.isClassDeclaration(node) || !node.name || !node.jsDoc?.length) return;
      const omits = node.jsDoc.flatMap(doc => parseJsDocTags(doc.getFullText()))
        .filter(tag => tag.tag === 'omitinherited')
        .map(tag => {
          const [kind, name = ''] = `${tag.name} ${tag.description}`.trim().split(/\s+/);
          return { kind, name };
        })
        .filter(({ kind, name }) => kinds[kind] && name);
      if (!omits.length) return;
      if (!omitsByModule.has(moduleDoc.path)) omitsByModule.set(moduleDoc.path, new Map());
      omitsByModule.get(moduleDoc.path).set(node.name.getText(), omits);
    },
    packageLinkPhase({ customElementsManifest }) {
      for (const mod of customElementsManifest.modules ?? []) {
        const byClass = omitsByModule.get(mod.path);
        if (!byClass) continue;
        for (const decl of mod.declarations ?? []) {
          for (const { kind, name } of byClass.get(decl.name) ?? []) {
            for (const list of kinds[kind]) {
              if (!decl[list]) continue;
              decl[list] = decl[list].filter(item => !(item.inheritedFrom && matches(name, item.name)));
            }
          }
        }
      }
    },
  };
}

/**
 * Cleanup of the final manifest:
 * - The analyzer writes the module of a declaration imported from another file
 *   with a leading slash (`/components/x/src/DileX.js`), while `modules[].path`
 *   has none (`components/x/src/DileX.js`). Tools that link a
 *   `custom-element-definition` (tag name) to its class by comparing both paths
 *   would not find the class. The slash is removed from every `module` reference.
 * - The tag definitions of `@internal` classes are removed, and so are the
 *   modules left with nothing.
 * - Static Lit/form plumbing (`static get properties()`, `static styles`,
 *   `static formAssociated`, `static shadowRootOptions`) is not API of the
 *   element: it is removed from the members.
 */
function manifestCleanupPlugin() {
  const plumbing = new Set(['properties', 'styles', 'formAssociated', 'shadowRootOptions']);

  function normalizeModules(value) {
    if (Array.isArray(value)) {
      value.forEach(normalizeModules);
    } else if (value && typeof value === 'object') {
      for (const [key, child] of Object.entries(value)) {
        if (key === 'module' && typeof child === 'string' && child.startsWith('/')) {
          value[key] = child.replace(/^\/+/, '');
        } else {
          normalizeModules(child);
        }
      }
    }
  }

  return {
    name: 'dile-manifest-cleanup',
    packageLinkPhase({ customElementsManifest }) {
      const modules = customElementsManifest.modules ?? [];
      normalizeModules(modules);
      // `@internal` removes the class, but not the `customElements.define()` of its
      // tag, which would point to a declaration that is not in the manifest.
      const paths = new Set(modules.map(mod => mod.path));
      const declarations = new Set(modules.flatMap(mod => (mod.declarations ?? []).map(decl => `${mod.path}#${decl.name}`)));
      for (const mod of modules) {
        if (!mod.exports) continue;
        mod.exports = mod.exports.filter(exp => !(exp.kind === 'custom-element-definition'
          && paths.has(exp.declaration?.module)
          && !declarations.has(`${exp.declaration.module}#${exp.declaration.name}`)));
      }
      customElementsManifest.modules = modules.filter(mod => mod.declarations?.length || mod.exports?.length);
      for (const mod of customElementsManifest.modules) {
        for (const decl of mod.declarations ?? []) {
          if (!decl.members) continue;
          decl.members = decl.members.filter(member => !(member.static && plumbing.has(member.name)));
        }
      }
    },
  };
}

export default {
  globs: ['**/*.js'],
  exclude: [
    'node_modules/**',
    // Test files define helper elements (`*-test-form`, `wrapped-test-*`...)
    '**/*.spec.js',
    '**/*.test.js',
    '**/*-test-helpers.js',
    '**/test/**',
    '**/__screenshots__/**',
    // Build helpers, not components
    'vite-plugin.js',
    // @dile/scanner: internal helpers, not exported in its index.js
    'src/scanner-engine.js',
    'src/image-utils.js',
    'src/pdf-builder.js',
    'src/corner-editor-styles.js',
    // @dile/iconlib: thousands of generated icon elements (`dile-lucide-icon-*`...)
    // with no API of their own. They would make the manifest tens of MB.
    '*-icons/**',
  ],
  outdir: '.',
  litelement: true,
  // The `customElements` field is set by hand in each package.json
  packagejson: false,
  plugins: [litPrivateStatePlugin(), mixinJsDocPlugin(), computedEventNamesPlugin(), omitInheritedPlugin(), manifestCleanupPlugin()],
};
