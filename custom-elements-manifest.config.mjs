// Shared configuration of @custom-elements-manifest/analyzer for every package.
// Each package runs it from its own folder (`npm run analyze`, also run by
// `prepublishOnly`), so the globs are relative to the package root and the
// manifest is written to `<package>/custom-elements.json`, which is not
// committed (see .gitignore).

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
    // @dile/iconlib: thousands of generated icon elements (`dile-lucide-icon-*`...)
    // with no API of their own. They would make the manifest tens of MB.
    '*-icons/**',
  ],
  outdir: '.',
  litelement: true,
  // The `customElements` field is set by hand in each package.json
  packagejson: false,
  plugins: [litPrivateStatePlugin()],
};
