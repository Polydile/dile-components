import { AxiosInstanceBuilder } from './AxiosInstanceBuilder.js';

/**
 * Gives a component access to the Axios instance used for its requests.
 */
export const DileAxios = (superclass) => class extends superclass {
  /**
   * The Axios instance used for requests: `window.axiosInstance` when defined,
   * otherwise `window.axios`. When neither exists, a default instance is created
   * with `AxiosInstanceBuilder` and stored in `window.axios`.
   * @type {object}
   */
  get axiosInstance() {
    if (window.axiosInstance) {
      return window.axiosInstance;
    }
    if (window.axios) {
      return window.axios;
    }
    new AxiosInstanceBuilder()
    return window.axios;
  }
}