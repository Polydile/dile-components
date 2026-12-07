import { Routes, Router } from '@lit-labs/router';

class DileRoutes extends Routes {
  async goto(pathname) {
    await super.goto(pathname);
    document.dispatchEvent(new CustomEvent('dile-lib-route-changed', {
      detail: {
        pathname: window.location.pathname,
      }
    }));
  }
}

/**
 * Mixin for the root component of the application: registers the routes (`@lit-labs/router`) with
 * `createRoutes()` and handles the `dile-lib-navigate` requests of `DileAppNavigate` (`goToUrl()`,
 * `dile-router-link`) by pushing the URL to the history and going to the route. Render the routed
 * pages with `this._routes.outlet()`.
 *
 * @fires dile-lib-route-changed - After each route change. Dispatched on `document`, not on the element. `detail`: `{ pathname }`: the new `window.location.pathname`.
 */
export const DileAppRouter = (superclass) => class extends superclass {

  static get properties() {
    return {
      _routes: { type: Object },
    };
  }

  constructor() {
    super();
    /**
     * Bound `dile-lib-navigate` listener, added to `document` while connected.
     * @private
     */
    this.navigateHandler = this.programaticNavigation.bind(this);
  }

  /**
   * Handles a `dile-lib-navigate` event: pushes the URL to the history, goes to the route and sets the document title.
   * The URL can have a query string and a hash: the route is matched with its pathname. Navigations run
   * in order: one requested while another is in progress (e.g. a redirection from an `enter()` callback)
   * runs after it, so the last one requested wins.
   * @param {CustomEvent} e - The event, with `detail` `{ url, title }`.
   */
  programaticNavigation(e) {
    const { url, title } = e.detail;
    const pathname = new URL(url, window.location.href).pathname;
    history.pushState(null, '', url);
    if(title) {
      document.title = title;
    }
    this._pendingNavigation = (this._pendingNavigation ?? Promise.resolve())
      .then(() => this._routes.goto(pathname))
      .catch((error) => console.error(error));
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener('dile-lib-navigate', this.navigateHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener('dile-lib-navigate', this.navigateHandler); 
  }

  /**
   * Registers the routes of the application. Call it in the constructor.
   * @param {Array<object>} routes - Route declarations of `@lit-labs/router` (`{ path, render, enter }`).
   */
  createRoutes(routes) {
    new Router(this, []);

    this._routes = new DileRoutes(this, routes);
  }
}