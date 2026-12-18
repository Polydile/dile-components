import { deepMerge } from './deepMerge.js';
import { defaultConfig } from './defaultConfig.js';

let currentDefaults = defaultConfig;

/**
 * Sets the default CRUD config of the application: the values that every `CrudConfigBuilder` uses for
 * what its resource does not define. It is merged over the default config of the library, and replaces
 * the one set by a previous call. Without arguments, the defaults are again the ones of the library.
 *
 * Call it before the components that use the configs are created.
 * @param {...Object} configs - Partial configs, merged in order: the last one has priority.
 */
export function setDefaultCrudConfig(...configs) {
  currentDefaults = configs.reduce(deepMerge, defaultConfig);
}

/** The default config that applies now: the one of the library with the one of the application over it. */
export function getDefaultCrudConfig() {
  return currentDefaults;
}
