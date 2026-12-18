import { deepMerge } from './deepMerge.js';
import { getDefaultCrudConfig } from './defaultCrudConfig.js';

export class CrudConfigBuilder {
  /**
   * @param {string} endpoint - URL of the resource in the API.
   * @param {...Object} customConfigs - Partial configs of the resource, merged in order over the
   * default one (see `setDefaultCrudConfig()`): the last one has priority.
   */
  constructor(endpoint, ...customConfigs) {
    this._endpoint = endpoint;
    this._customConfigs = customConfigs;
  }

  /**
   * The resolved config. It is merged when it is first read, not in the constructor, because the module
   * of a resource can be evaluated before the application sets its default config.
   */
  get config() {
    const defaults = getDefaultCrudConfig();
    if (!this._config || this._defaults !== defaults) {
      this.config = { ...this._customConfigs.reduce(deepMerge, defaults), endpoint: this._endpoint };
    }
    return this._config;
  }

  set config(config) {
    this._defaults = getDefaultCrudConfig();
    this._config = config;
  }

  getConfig(endpoint = null) {
    if (endpoint !== null) {
      return { ...this.config, endpoint };
    }
    return this.config;
  }
}
