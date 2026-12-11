/**
 * The loader registered by the app, and the icons rendered without their module imported. The state
 * is global, so it is shared even if several copies of @dile/iconlib are loaded.
 */
const STATE_KEY = Symbol.for('dile.iconLoader');

function state() {
  if (!globalThis[STATE_KEY]) {
    globalThis[STATE_KEY] = {
      loader: null,
      missing: new Set(),
      loading: new Set(),
      warned: new Set(),
    };
  }
  return globalThis[STATE_KEY];
}

function parseTag(tag) {
  const match = /^dile-([a-z0-9]+)-icon-([a-z0-9-]+)$/.exec(tag);
  return match && { family: match[1], name: match[2] };
}

function warn(tag, error) {
  const { loader, warned } = state();
  if (warned.has(tag)) {
    return;
  }
  warned.add(tag);
  const icon = parseTag(tag);
  const module = icon ? `@dile/iconlib/${icon.family}-icons/${icon.name}.js` : 'its module';
  const reason = loader ? ' and the icon loader did not load it' : '';
  console.warn(`dile-iconlib: the icon element <${tag}> is not defined${reason}. Import "${module}" to show it.`, ...(error ? [error] : []));
}

async function load(tag) {
  const { loader, missing, loading } = state();
  if (loading.has(tag)) {
    return;
  }
  const icon = parseTag(tag);
  let error;
  if (loader && icon) {
    loading.add(tag);
    try {
      await loader(icon.family, icon.name);
    } catch (e) {
      error = e;
    }
    loading.delete(tag);
  }
  if (customElements.get(tag)) {
    missing.delete(tag);
  } else {
    warn(tag, error);
  }
}

/**
 * Called when an icon element is rendered. If it is still not defined after the current task (so the
 * icons imported later in the same module graph don't count), it is loaded with the loader of the app
 * or, without a loader or when it fails, a warning names the module to import, once per icon.
 * @param {string} tag - Tag name of the icon element.
 */
export function requestIcon(tag) {
  const { missing } = state();
  if (customElements.get(tag)) {
    return;
  }
  setTimeout(() => {
    if (!customElements.get(tag)) {
      missing.add(tag);
      load(tag);
    }
  });
}

/**
 * Registers the function that loads the icons whose module is not imported, so
 * `icon="family.name"` works without importing each icon by hand. Register it once in the app. The
 * icons already rendered without their module are loaded too.
 *
 * ```js
 * setIconLoader((family, name) => import(`./my-icons/${family}/${name}.js`));
 * ```
 *
 * @param {((family: string, name: string) => (Promise<any>|any))|null} loader - Receives the family
 *   (`"lucide"`) and the name (`"house"`) and imports the module that defines the icon element.
 *   `null` removes the loader.
 */
export function setIconLoader(loader) {
  const current = state();
  current.loader = loader;
  if (loader) {
    [...current.missing].forEach(load);
  }
}
