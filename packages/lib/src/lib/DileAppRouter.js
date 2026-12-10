import { Routes, Router } from '@lit-labs/router';

/**
 * Routes that run their navigations in order, whatever requests them: the initial load, the back and
 * forward buttons, the links and `goToUrl()`. `Routes` sets the current route when `enter()` finishes,
 * so a slow navigation would replace the page of a later one.
 * @private
 */
class DileRoutes extends Routes {
  // Without other navigations in progress it starts synchronously, so the first render of the app
  // already has the initial route when it has no enter().
  goto(pathname) {
    return this._gotoAfter(this._lastNavigation, pathname);
  }

  // Never starts synchronously: the code that follows a goToUrl() call runs before the enter() of the
  // route (e.g. `this.goToUrl('/'); store.dispatch(...)`).
  gotoDeferred(pathname) {
    return this._gotoAfter(this._lastNavigation ?? Promise.resolve(), pathname);
  }

  // `_lastNavigation` never rejects, so a failed enter() doesn't stop the next navigations. The error
  // goes to the caller of goto().
  async _gotoAfter(previous, pathname) {
    let finish;
    const navigation = new Promise((resolve) => {
      finish = resolve;
    });
    this._lastNavigation = navigation;
    try {
      if (previous) {
        await previous;
      }
      await super.goto(pathname);
      document.dispatchEvent(new CustomEvent('dile-lib-route-changed', {
        detail: {
          pathname: window.location.pathname,
        }
      }));
    } finally {
      if (this._lastNavigation === navigation) {
        this._lastNavigation = undefined;
      }
      finish();
    }
  }
}

/**
 * Mixin for the root component of the application: registers the routes (`@lit-labs/router`) with
 * `createRoutes()` and handles the `dile-lib-navigate` requests of `DileAppNavigate` (`goToUrl()`,
 * `dile-router-link`) by pushing the URL to the history and going to the route. Render the routed
 * pages with `this._routes.outlet()`.
 *
 * All the navigations run in order (the initial load, the back and forward buttons, the links and
 * `goToUrl()`): one requested while another is in progress runs after it, so the last one requested wins.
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
   * The URL can have a query string and a hash: the route is matched with its pathname. It runs after the
   * navigations in progress (e.g. the initial one, or the one of the `enter()` callback that redirects).
   * @param {CustomEvent} e - The event, with `detail` `{ url, title }`.
   */
  programaticNavigation(e) {
    const { url, title } = e.detail;
    const pathname = new URL(url, window.location.href).pathname;
    history.pushState(null, '', url);
    if(title) {
      document.title = title;
    }
    this._routes.gotoDeferred(pathname).catch((error) => console.error(error));
  }

  connectedCallback() {
    // Before super: it starts the initial navigation, whose enter() can already redirect.
    document.addEventListener('dile-lib-navigate', this.navigateHandler);
    super.connectedCallback();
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