import { LitElement, html } from 'lit';
import '@dile/iconlib/lucide-icons/zoom-in.js';
import '@dile/iconlib/lucide-icons/zoom-out.js';
import '@dile/iconlib/lucide-icons/download.js';
import '@dile/iconlib/lucide-icons/maximize.js';
import '@dile/iconlib/lucide-icons/minimize.js';
import '@dile/iconlib/lucide-icons/copy.js';
import '@dile/iconlib/lucide-icons/check.js';
import '@dile/iconlib/lucide-icons/share-2.js';
import { DileI18nMixin } from './DileI18nMixin.js';
import { translations as defaultTranslations } from './i18n/en.js';

/** Time the copy button shows the check icon after copying, in milliseconds. */
const COPIED_FEEDBACK_TIME = 1500;

/**
 * Base class of the viewers of `@dile/viewer` (`dile-pdf-viewer`, `dile-image-viewer`, `dile-text-viewer`).
 * It is not a custom element: extend it to create a viewer with the same interface.
 *
 * It renders the toolbar (with zoom, full screen, copy, share and download buttons) and the canvas area, and implements:
 * the load of `src` (dropping the results of old loads when `src` changes while loading), zoom keeping the point
 * at the center of the visible area in place, moving the content by dragging it with the mouse, contextual
 * keyboard shortcuts (active while the component has focus or the mouse is over it), full screen, copy to the
 * clipboard, share through the Web Share API, download and a live region that announces the load and the zoom changes.
 *
 * A viewer sets `static eventPrefix` (its events are `<eventPrefix>-opened`, `<eventPrefix>-error`...) and
 * implements `_loadSource(src)`, `_applyLoaded(result)`, `_clearLoaded()`, `_isLoaded()`, `renderViewerContent()`,
 * `_contentElement` and `_getCopyContent()`. The other `_` methods are hooks with a default implementation.
 */
export class DileViewerBase extends DileI18nMixin(LitElement) {

  /** Prefix of the names of the events of the viewer. */
  static eventPrefix = 'dile-viewer';

  static get properties() {
    return {
      /** URL of the file. Same origin or served with CORS. Changing it loads the new file; empty, the viewer shows nothing. */
      src: { type: String },
      /** File name used when the user downloads the file. When empty, the name is taken from `src`. */
      filename: { type: String },
      /** Zoom level. The zoom buttons change it in steps, between a minimum and a maximum that depend on the viewer. */
      scale: { type: Number },
      /** Whether the file is being loaded. Set by the component (read only in practice). */
      loading: { type: Boolean },
      /** Error message shown when the file fails to load, empty otherwise. Set by the component (read only in practice). */
      errorMessage: { type: String },
      /** Interface language: `"en"` or `"es"`. */
      language: { type: String },
      /** Does not render the download button of the toolbar, for apps that have their own. The `download()` method still works. Attribute `hide-download`. */
      hideDownload: { type: Boolean, attribute: 'hide-download' },
      /** Does not render the full screen button of the toolbar (it is not rendered either when the browser does not allow full screen). Attribute `hide-fullscreen`. */
      hideFullscreen: { type: Boolean, attribute: 'hide-fullscreen' },
      /** Disables moving the visible part of the content by dragging it with the mouse when it does not fit in the canvas area. Attribute `disable-pan`. */
      disablePan: { type: Boolean, attribute: 'disable-pan' },
      /** Does not render the copy button of the toolbar and disables the `C` key. The `copy()` method still works. The button is not rendered either when the browser cannot write to the clipboard. Attribute `hide-copy`. */
      hideCopy: { type: Boolean, attribute: 'hide-copy' },
      /** Does not render the share button of the toolbar. The `share()` method still works. The button is only rendered when the browser can share the loaded file (Web Share API). Attribute `hide-share`. */
      hideShare: { type: Boolean, attribute: 'hide-share' },
      /** Whether the copy button shows the check icon, after copying. */
      _copied: { state: true },
      /** Whether the browser can share the loaded file. */
      _canShare: { state: true },
      /** Whether the content overflows the canvas area and can be dragged. */
      _pannable: { state: true },
      /** Whether the user is dragging the content. */
      _panning: { state: true },
      /** Whether the component is in full screen. */
      _fullscreen: { state: true },
    };
  }

  constructor() {
    super();
    this.src = '';
    this.filename = '';
    this.scale = 1;
    this.loading = true;
    this.errorMessage = '';
    this.hideDownload = false;
    this.hideFullscreen = false;
    this.disablePan = false;
    this.hideCopy = false;
    this.hideShare = false;
    this._copied = false;
    this._canShare = false;
    /**
     * Timer that hides the check icon of the copy button.
     * @private
     */
    this._copiedTimer = null;
    /**
     * Promise of the data to share (`_getShareData()`), prepared after the load so `share()` can call
     * `navigator.share()` while the click is still a user gesture.
     * @private
     */
    this._sharePromise = null;
    /**
     * The data to share, once `_sharePromise` resolves.
     * @private
     */
    this._shareData = null;
    this._pannable = false;
    this._panning = false;
    this._fullscreen = false;
    /**
     * Pointer and scroll position where the current drag started.
     * @private
     */
    this._panStart = null;
    /**
     * Point of the content (fractions of its width and height) to keep centered after the next render.
     * @private
     */
    this._zoomAnchor = null;
    /**
     * Whether the file of the last load has been shown. Until then there is no view to keep in place:
     * the content still has the size of the previous file, or none.
     * @private
     */
    this._viewShown = false;
    /**
     * Calls `_onResize()` when the size of the canvas area changes.
     * @private
     */
    this._resizeObserver = null;
    /**
     * Whether the component has focus or the mouse is over it, so the keyboard shortcuts apply.
     * @private
     */
    this._isComponentFocused = false;
    /**
     * Visually hidden live region, appended to `document.body`, that announces load and zoom changes.
     * @private
     */
    this._announcer = null;
    /** @private */
    this._keyHandler = (e) => this._handleKeyPress(e);
    /** @private */
    this._fullscreenHandler = () => this._onFullscreenChange();

    this.addEventListener('mouseenter', () => { this._isComponentFocused = true; });
    this.addEventListener('mouseleave', () => { this._isComponentFocused = false; });
    this.addEventListener('focusin', () => { this._isComponentFocused = true; });
    this.addEventListener('focusout', () => { this._isComponentFocused = false; });
  }

  /** Minimum value of `scale`. */
  get minScale() { return 0.5; }
  /** Maximum value of `scale`. */
  get maxScale() { return 3; }
  /** Step of the zoom buttons. */
  get scaleStep() { return 0.2; }

  connectedCallback() {
    super.connectedCallback();
    this._createAnnouncer();
    document.addEventListener('keydown', this._keyHandler);
    document.addEventListener('fullscreenchange', this._fullscreenHandler);
    const canvasWrapper = this._wrapper;
    if (this._resizeObserver && canvasWrapper) {
      this._resizeObserver.observe(canvasWrapper);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
    }
    document.removeEventListener('keydown', this._keyHandler);
    document.removeEventListener('fullscreenchange', this._fullscreenHandler);
    if (this._announcer && this._announcer.parentNode) {
      this._announcer.parentNode.removeChild(this._announcer);
    }
    this._announcer = null;
    clearTimeout(this._copiedTimer);
    this._copied = false;
  }

  firstUpdated() {
    this.loadDocument();
    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this._onResize());
      this._resizeObserver.observe(this._wrapper);
    }
  }

  willUpdate(changedProperties) {
    // The translations are imported asynchronously: a load can fail before they arrive,
    // and the language can change later. Keep the error message in the current language.
    if (changedProperties.has('translations') && this._loadFailed) {
      this.errorMessage = this._getErrorMessage();
    }
    if (this._isZoomChange(changedProperties)) {
      this._zoomAnchor = this._zoomAnchor || this._getViewCenter();
    }
  }

  updated(changedProperties) {
    // The first load is done in `firstUpdated()`; later changes of `src` load the new file once.
    if (changedProperties.has('src') && this.src !== this._loadedSrc) {
      this._onSrcChanged(changedProperties);
      this.loadDocument();
      return;
    }
    if (this._isLoaded() && this._needsRenderView(changedProperties)) {
      this._renderView();
    }
    if (changedProperties.has('disablePan') || changedProperties.has('loading') || changedProperties.has('errorMessage')) {
      this._updatePannable();
    }
    if (changedProperties.has('hideShare') && !this.hideShare && this._isLoaded() && !this.loading && !this._sharePromise) {
      this._prepareShare();
    }
  }

  /**
   * Loads the file at `src` and renders it. Called on the first render and when `src` changes;
   * call it to reload the same `src`.
   * @returns {Promise<void>}
   */
  async loadDocument() {
    /**
     * The `src` of the last load started, so a change of `src` does not load it twice.
     * @private
     */
    this._loadedSrc = this.src;
    /**
     * Number of the last load started, to drop the results of older ones (also of the same `src`).
     * @private
     */
    const loadId = this._loadId = (this._loadId || 0) + 1;
    /**
     * Whether the last load failed, to translate `errorMessage` again when the translations change.
     * @private
     */
    this._loadFailed = false;
    this.errorMessage = '';
    this._viewShown = false;
    this._zoomAnchor = null;
    this._resetShare();
    if (!this.src) {
      // Without `src` nothing is shown.
      this.loading = false;
      this._clearLoaded();
      this._updatePannable();
      return;
    }
    const src = this.src;
    this.loading = true;
    try {
      const result = await this._loadSource(src);
      // A newer load started while this one was in progress: drop this result.
      if (loadId !== this._loadId) {
        this._discardLoaded(result);
        return;
      }
      this._applyLoaded(result);
      this.loading = false;
      await this._renderView();
      this.announce(this._loadedAnnouncement());
      this._dispatch('opened', this._openedDetail());
      if (!this.hideShare) {
        this._prepareShare();
      }
    } catch (error) {
      if (loadId !== this._loadId) {
        return;
      }
      console.error(`${this.localName}: error loading`, src, error);
      this.loading = false;
      this._loadFailed = true;
      this.errorMessage = this._getErrorMessage();
      this.announce(this.errorMessage);
      this._dispatch('error', { error });
    }
  }

  /**
   * Drops the load in progress, if any: its result is discarded when it arrives. Called when the component
   * is disconnected.
   * @protected
   */
  _cancelLoad() {
    this._loadId = (this._loadId || 0) + 1;
  }

  /**
   * `_errorText()`, or the generic English message while the translations are not loaded.
   * @private
   */
  _getErrorMessage() {
    return this._errorText() || defaultTranslations.error_loading_file;
  }

  /**
   * Text announced to assistive technologies through the live region of the component.
   * @param {string} text
   */
  announce(text) {
    if (this._announcer && text) {
      this._announcer.textContent = text;
    }
  }

  /** Increases `scale` by one step, up to the maximum. */
  zoomIn() {
    this._setScale(this.scale + this.scaleStep);
  }

  /** Decreases `scale` by one step, down to the minimum. */
  zoomOut() {
    this._setScale(this.scale - this.scaleStep);
  }

  /** @private */
  _setScale(scale) {
    this.scale = Math.min(this.maxScale, Math.max(this.minScale, +scale.toFixed(2)));
    this.announce(this.getZoomText());
  }

  /**
   * Text of the zoom level ("Zoom level: 120%"), in the current language.
   * @returns {string}
   */
  getZoomText() {
    return (this.translations.zoom_level || '').replace('{zoom}', Math.round(this.scale * 100));
  }

  /**
   * Enters full screen with the component, or leaves it when it is already in full screen.
   * @returns {Promise<void>}
   */
  async toggleFullscreen() {
    try {
      if (document.fullscreenElement === this) {
        await document.exitFullscreen();
      } else {
        await this.requestFullscreen();
      }
    } catch (error) {
      console.warn(`${this.localName}: full screen not available`, error);
    }
  }

  /** @private */
  _onFullscreenChange() {
    const fullscreen = document.fullscreenElement === this;
    if (fullscreen !== this._fullscreen) {
      this._fullscreen = fullscreen;
      this._dispatch('fullscreen-changed', { fullscreen });
    }
  }

  /**
   * Downloads the loaded file with the name in `filename` (or the name in `src`). Dispatches
   * `<prefix>-download-requested` before and `<prefix>-downloaded` after.
   * @returns {Promise<void>}
   */
  async download() {
    this._dispatch('download-requested');
    const blob = await this._getDownloadBlob();
    const url = blob ? URL.createObjectURL(blob) : this.src;
    const link = document.createElement('a');
    link.href = url;
    link.download = this._getDownloadName();
    link.click();
    if (blob) {
      URL.revokeObjectURL(url);
    }
    this._dispatch('downloaded');
  }

  /**
   * Copies what the viewer shows to the clipboard: the text in `dile-text-viewer`, the image (rotated, as PNG)
   * in `dile-image-viewer` and the current page (as a PNG image) in `dile-pdf-viewer`. Dispatches
   * `<prefix>-copied` or `<prefix>-copy-error`, and announces the result.
   *
   * Call it from a user gesture (a click or a key press), and synchronously: the browsers only allow
   * writing to the clipboard there. It needs `navigator.clipboard` (secure pages; in an iframe, the
   * `clipboard-write` permission).
   * @returns {Promise<boolean>} Resolves with `true` when copied, `false` when it failed. Never rejects.
   */
  copy() {
    let write;
    let contentError = null;
    let type = 'text/plain';
    try {
      const content = this._isLoaded() && !this.loading && !this.errorMessage ? this._getCopyContent() : null;
      if (!content) {
        throw new Error('There is nothing loaded to copy');
      }
      const clipboard = navigator.clipboard;
      if (!clipboard) {
        throw new Error('The clipboard is not available');
      }
      if (typeof content.text === 'string') {
        write = clipboard.writeText(content.text);
      } else {
        type = content.type;
        // Remember the error of the content: the clipboard reports a generic one.
        const blob = Promise.resolve(content.blob);
        blob.catch((error) => { contentError = error; });
        // Safari needs the ClipboardItem created during the gesture, with a promise of the content.
        write = clipboard.write([new ClipboardItem({ [type]: blob })]);
      }
    } catch (error) {
      write = Promise.reject(error);
    }
    return write.then(() => {
      this._showCopied();
      this.announce(this.translations.copied || defaultTranslations.copied);
      this._dispatch('copied', { type });
      return true;
    }, (error) => {
      const reported = contentError || error;
      console.warn(`${this.localName}: copy failed`, reported);
      this.announce(this.translations.copy_error || defaultTranslations.copy_error);
      this._dispatch('copy-error', { error: reported });
      return false;
    });
  }

  /** @private */
  _showCopied() {
    clearTimeout(this._copiedTimer);
    this._copied = true;
    this._copiedTimer = setTimeout(() => { this._copied = false; }, COPIED_FEEDBACK_TIME);
  }

  /**
   * Whether the browser can copy the content of this viewer to the clipboard.
   * @protected
   * @returns {boolean}
   */
  _copySupported() {
    if (typeof navigator === 'undefined' || !navigator.clipboard?.write || typeof ClipboardItem === 'undefined') {
      return false;
    }
    return typeof ClipboardItem.supports !== 'function' || ClipboardItem.supports('image/png');
  }

  /** @private */
  _showCopyButton() {
    return !this.hideCopy && this._copySupported();
  }

  /**
   * Shares the loaded file (the same file and name as `download()`) through the Web Share API, so the user can send
   * it to another app (a chat, the mail...). Dispatches `<prefix>-shared`, or `<prefix>-share-error` when it fails;
   * cancelling the share sheet is not an error. Call it from a user gesture.
   *
   * The share button is only rendered when the browser can share the file (`navigator.canShare()`): mobile browsers
   * and Safari can; desktop Chrome depends on the system, and desktop Firefox cannot.
   * @returns {Promise<boolean>} Resolves with `true` when shared, `false` when it was cancelled or failed. Never rejects.
   */
  async share() {
    try {
      if (!shareSupported()) {
        throw new Error('The Web Share API is not available');
      }
      // The data is usually ready: then `navigator.share()` is called during the gesture.
      const data = this._shareData || await (this._sharePromise || this._prepareShare());
      if (!data) {
        throw new Error('There is nothing to share');
      }
      await navigator.share(data);
      this._dispatch('shared', this._sharedDetail(data));
      return true;
    } catch (error) {
      if (error?.name === 'AbortError') {
        return false;
      }
      console.warn(`${this.localName}: share failed`, error);
      this.announce(this.translations.share_error || defaultTranslations.share_error);
      this._dispatch('share-error', { error });
      return false;
    }
  }

  /** @private */
  _resetShare() {
    this._sharePromise = null;
    this._shareData = null;
    this._canShare = false;
  }

  /**
   * Builds the data to share (`_getShareData()`) and checks whether the browser can share it.
   * @private
   * @returns {Promise<ShareData|null>}
   */
  _prepareShare() {
    const src = this.src;
    const promise = (async () => {
      // Without the Web Share API there is nothing to prepare (and no need to fetch an image again).
      if (!shareSupported() || !this._isLoaded()) {
        return null;
      }
      return this._getShareData();
    })().catch(() => null);
    this._sharePromise = promise;
    promise.then((data) => {
      if (this._sharePromise !== promise || src !== this.src) {
        return;
      }
      this._shareData = data;
      try {
        this._canShare = !!data && !!navigator.canShare(data);
      } catch (_) {
        this._canShare = false;
      }
    });
    return promise;
  }

  /** @private */
  _getDownloadName() {
    if (this.filename) {
      return this.filename;
    }
    const name = (this.src || '').split(/[?#]/)[0].split('/').pop();
    return name && !this.src.startsWith('data:') && !this.src.startsWith('blob:') ? decodeURIComponent(name) : this._defaultDownloadName();
  }

  /**
   * Name of the downloaded file when there is no `filename` and `src` has no name (`data:` and `blob:` URLs).
   * @protected
   * @returns {string}
   */
  _defaultDownloadName() {
    return 'download';
  }

  /**
   * Dispatches a bubbling and composed event named `<eventPrefix>-<name>`.
   * @protected
   */
  _dispatch(name, detail) {
    this.dispatchEvent(new CustomEvent(`${this.constructor.eventPrefix}-${name}`, {
      bubbles: true,
      composed: true,
      detail,
    }));
  }

  /**
   * Handles the keyboard shortcuts (listener on `document`).
   * @private
   */
  _handleKeyPress(e) {
    if (!this._isComponentFocused || e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }
    const path = typeof e.composedPath === 'function' ? e.composedPath() : [e.target];
    const realTarget = path[0] || e.target;

    // Never intercept typing inside form fields
    const isFormField = path.some((node) => {
      const tag = node && node.tagName ? node.tagName.toLowerCase() : '';
      return tag === 'input' || tag === 'textarea' || tag === 'select';
    });
    if (isFormField) {
      return;
    }

    const isSpace = e.key === ' ' || e.key === 'Spacebar';
    // Space while a toolbar button of this component is focused: let the button's own activation handle it.
    if (isSpace && realTarget && realTarget.tagName === 'BUTTON' && this.shadowRoot && this.shadowRoot.contains(realTarget)) {
      return;
    }

    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      this.zoomIn();
      return;
    }
    if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      this.zoomOut();
      return;
    }
    if ((e.key === 'f' || e.key === 'F') && this._canFullscreen()) {
      e.preventDefault();
      this.toggleFullscreen();
      return;
    }
    if ((e.key === 'c' || e.key === 'C') && this._showCopyButton() && this._isLoaded()) {
      e.preventDefault();
      this.copy();
      return;
    }
    if (this._handleKey(e, isSpace)) {
      e.preventDefault();
    }
  }

  /**
   * Keyboard shortcuts of the viewer. Returns `true` when the key was handled.
   * @protected
   * @param {KeyboardEvent} e
   * @param {boolean} isSpace
   * @returns {boolean}
   */
  _handleKey(e, isSpace) {
    return false;
  }

  /**
   * Scrolls the canvas area, when the content overflows it. Returns `true` if it can scroll.
   * @protected
   */
  _scrollWrapper(dx, dy) {
    const wrapper = this._wrapper;
    this._updatePannable();
    if (!wrapper || !this._pannable) {
      return false;
    }
    wrapper.scrollLeft += dx;
    wrapper.scrollTop += dy;
    return true;
  }

  /** @private */
  _canFullscreen() {
    return !this.hideFullscreen && typeof document !== 'undefined' && !!document.fullscreenEnabled;
  }

  /** @private */
  _createAnnouncer() {
    if (this._announcer) {
      return;
    }
    this._announcer = document.createElement('div');
    this._announcer.setAttribute('role', 'status');
    this._announcer.setAttribute('aria-live', 'polite');
    this._announcer.setAttribute('aria-atomic', 'true');
    Object.assign(this._announcer.style, {
      position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden',
    });
    document.body.appendChild(this._announcer);
  }

  // ----- Hooks for the viewers -----

  /**
   * Loads the file at `src`. Resolves with whatever `_applyLoaded()` needs and rejects when it fails.
   * @protected
   * @param {string} src
   * @returns {Promise<any>}
   */
  async _loadSource(src) {
    throw new Error('_loadSource() not implemented');
  }

  /**
   * Stores the result of `_loadSource()` in the component.
   * @protected
   */
  _applyLoaded(result) {}

  /**
   * Removes the loaded file, when `src` is empty. Release here what `_applyLoaded()` stored.
   * @protected
   */
  _clearLoaded() {}

  /**
   * Releases the result of a `_loadSource()` that is dropped because a newer load started.
   * @protected
   */
  _discardLoaded(result) {}

  /**
   * Whether a file is loaded.
   * @protected
   * @returns {boolean}
   */
  _isLoaded() {
    return false;
  }

  /**
   * Called when `src` changes, before loading the new file (also when the new `src` is empty: then `_clearLoaded()` follows).
   * @protected
   */
  _onSrcChanged(changedProperties) {}

  /**
   * Whether the changes are a zoom whose center has to stay in place.
   * @protected
   */
  _isZoomChange(changedProperties) {
    return changedProperties.has('scale') && changedProperties.get('scale') !== undefined;
  }

  /**
   * Whether the changes need `_renderView()`.
   * @protected
   */
  _needsRenderView(changedProperties) {
    return changedProperties.has('scale');
  }

  /**
   * Updates the view after a load or a change that needs it (zoom...). Called after the render of the component.
   * The default implementation waits for the render, restores the zoom center and updates whether the content can be dragged.
   * @protected
   * @returns {Promise<void>}
   */
  async _renderView() {
    await this.updateComplete;
    this._applyZoomAnchor();
    this._updatePannable();
  }

  /**
   * Called when the size of the canvas area changes.
   * @protected
   */
  _onResize() {
    this._updatePannable();
  }

  /**
   * Content to download, or `null` to download `src` directly.
   * @protected
   * @returns {Promise<Blob|null>}
   */
  async _getDownloadBlob() {
    return null;
  }

  /**
   * Data passed to `navigator.share()`, or `null` when there is nothing to share. The default implementation
   * shares the file of `_getDownloadBlob()` with the name of `download()`.
   * @protected
   * @returns {Promise<ShareData|null>}
   */
  async _getShareData() {
    const blob = await this._getDownloadBlob();
    if (!blob) {
      return null;
    }
    const file = new File([blob], this._getDownloadName(), { type: blob.type });
    return { files: [file], title: file.name };
  }

  /**
   * `detail` of the `<prefix>-shared` event, from the data shared. The default implementation is `{ file }`.
   * @protected
   * @param {ShareData} data
   */
  _sharedDetail(data) {
    return { file: data.files?.[0] };
  }

  /**
   * Whether the toolbar renders the download button. The default implementation is `!hideDownload`.
   * @protected
   * @returns {boolean}
   */
  _showDownloadButton() {
    return !this.hideDownload;
  }

  /**
   * What `copy()` puts on the clipboard: `{ text }` for text, or `{ type, blob }` with a MIME type the clipboard
   * accepts (`"image/png"`) and the Blob or a promise of it. Called synchronously during the user gesture,
   * only while a file is loaded: return a promise in `blob` for content that takes time to generate.
   * @protected
   * @returns {{ text: string } | { type: string, blob: Blob|Promise<Blob> } | null}
   */
  _getCopyContent() {
    return null;
  }

  /**
   * Label of the copy button.
   * @protected
   */
  _copyLabel() {
    return this.translations.copy || '';
  }

  /**
   * Description of the `C` key, for the keyboard shortcuts of the toolbar.
   * @protected
   */
  _copyShortcutText() {
    return this.translations.shortcuts_copy || '';
  }

  /** @protected */
  _openedDetail() {
    return undefined;
  }

  /** @protected */
  _loadedAnnouncement() {
    return '';
  }

  /** @protected */
  _loadingText() {
    return this.translations.loading_file || '';
  }

  /** @protected */
  _errorText() {
    return this.translations.error_loading_file || '';
  }

  /** @protected */
  _viewerLabel() {
    return '';
  }

  /** Keyboard shortcuts of the viewer, for the description of the toolbar. @protected */
  _keyboardShortcutsText() {
    return '';
  }

  /**
   * Element that holds the content in the canvas area, used to keep the zoom center in place.
   * @protected
   * @returns {HTMLElement|null}
   */
  get _contentElement() {
    return null;
  }

  /** @private */
  get _wrapper() {
    return this.shadowRoot?.querySelector('.Canvas-wrapper') || null;
  }

  // ----- Zoom anchor and pan -----

  /**
   * Scrolls to keep the zoom center in place, if there is a pending one. The first time after each load,
   * it scrolls to the start of the content instead. Call it when the content has its new size.
   * @protected
   */
  _applyZoomAnchor() {
    if (!this._viewShown) {
      // While loading, this is a render of the previous file.
      const wrapper = this._wrapper;
      if (wrapper && !this.loading) {
        wrapper.scrollTop = 0;
        wrapper.scrollLeft = 0;
        this._viewShown = true;
      }
      return;
    }
    if (this._zoomAnchor) {
      this._scrollToViewCenter(this._zoomAnchor);
      this._zoomAnchor = null;
    }
  }

  /**
   * Point of the content at the center of the visible area, as fractions (0 to 1) of the content size,
   * or `null` when no content has been shown since the last load.
   * @private
   * @returns {{ x: number, y: number } | null}
   */
  _getViewCenter() {
    const wrapper = this._wrapper;
    const content = this._contentElement;
    if (!this._viewShown || !wrapper || !content || content.hidden) {
      return null;
    }
    const contentRect = content.getBoundingClientRect();
    if (!contentRect.width || !contentRect.height) {
      return null;
    }
    const center = this._getWrapperCenter(wrapper);
    const clamp = (value) => Math.min(1, Math.max(0, value));
    return {
      x: clamp((center.x - contentRect.left) / contentRect.width),
      y: clamp((center.y - contentRect.top) / contentRect.height),
    };
  }

  /**
   * Scrolls the canvas area so the given point of the content is at the center of the visible area.
   * @private
   * @param {{ x: number, y: number }} point Fractions (0 to 1) of the content size.
   */
  _scrollToViewCenter(point) {
    const wrapper = this._wrapper;
    const content = this._contentElement;
    if (!wrapper || !content) {
      return;
    }
    const contentRect = content.getBoundingClientRect();
    const center = this._getWrapperCenter(wrapper);
    wrapper.scrollLeft += contentRect.left + point.x * contentRect.width - center.x;
    wrapper.scrollTop += contentRect.top + point.y * contentRect.height - center.y;
  }

  /**
   * Center of the visible area of the canvas wrapper, in viewport coordinates.
   * @private
   */
  _getWrapperCenter(wrapper) {
    const rect = wrapper.getBoundingClientRect();
    return {
      x: rect.left + wrapper.clientLeft + wrapper.clientWidth / 2,
      y: rect.top + wrapper.clientTop + wrapper.clientHeight / 2,
    };
  }

  /**
   * Updates whether the content overflows the canvas area and can be dragged.
   * @private
   */
  _updatePannable() {
    const wrapper = this._wrapper;
    this._pannable = !!wrapper && !this.disablePan && !this.loading && !this.errorMessage
      && (wrapper.scrollWidth > wrapper.clientWidth || wrapper.scrollHeight > wrapper.clientHeight);
  }

  /** @private */
  _onPanStart(e) {
    const wrapper = e.currentTarget;
    if (this.disablePan || e.pointerType !== 'mouse' || e.button !== 0) {
      return;
    }
    this._updatePannable();
    if (!this._pannable) {
      return;
    }
    // Leave the clicks on the scrollbars to the browser.
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left - wrapper.clientLeft;
    const y = e.clientY - rect.top - wrapper.clientTop;
    if (x >= wrapper.clientWidth || y >= wrapper.clientHeight) {
      return;
    }
    e.preventDefault();
    wrapper.focus({ preventScroll: true });
    this._panStart = {
      pointerId: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      scrollLeft: wrapper.scrollLeft,
      scrollTop: wrapper.scrollTop,
    };
    this._panning = true;
    if (wrapper.setPointerCapture) {
      try {
        wrapper.setPointerCapture(e.pointerId);
      } catch (_) {
        // The pointer is not active (synthetic events): the drag works without capture.
      }
    }
  }

  /** @private */
  _onPanMove(e) {
    if (!this._panStart || e.pointerId !== this._panStart.pointerId) {
      return;
    }
    const wrapper = e.currentTarget;
    wrapper.scrollLeft = this._panStart.scrollLeft - (e.clientX - this._panStart.x);
    wrapper.scrollTop = this._panStart.scrollTop - (e.clientY - this._panStart.y);
  }

  /** @private */
  _onPanEnd(e) {
    if (!this._panStart || e.pointerId !== this._panStart.pointerId) {
      return;
    }
    this._panStart = null;
    this._panning = false;
  }

  /** @private */
  _onCopyClick() {
    this.copy();
  }

  /** @private */
  _onShareClick() {
    this.share();
  }

  /** @private */
  _onScroll() {
    this._dispatch('scrolled');
  }

  // ----- Render -----

  render() {
    const t = this.translations;
    const showCopy = this._showCopyButton();
    const shortcuts = [this._keyboardShortcutsText(), t.shortcuts_zoom, showCopy ? this._copyShortcutText() : '', t.shortcuts_note]
      .filter(Boolean).join(' ');
    const ready = this._isLoaded() && !this.loading && !this.errorMessage;
    return html`
      <div role="region" aria-label="${this._viewerLabel()}" aria-description="${shortcuts}" class="Toolbar">
        ${this.renderToolbarStart()}
        <div class="Toolbar-spacer"></div>
        <button @click="${this.zoomOut}" ?disabled=${this.scale <= this.minScale} aria-label="${t.zoom_out}">
          <dile-lucide-icon-zoom-out></dile-lucide-icon-zoom-out>
        </button>
        <button @click="${this.zoomIn}" ?disabled=${this.scale >= this.maxScale} aria-label="${t.zoom_in}">
          <dile-lucide-icon-zoom-in></dile-lucide-icon-zoom-in>
        </button>
        ${this.renderToolbarEnd()}
        ${this._canFullscreen() ? html`
          <button @click="${this.toggleFullscreen}" aria-pressed="${this._fullscreen ? 'true' : 'false'}" aria-label="${t.full_screen}">
            ${this._fullscreen
              ? html`<dile-lucide-icon-minimize></dile-lucide-icon-minimize>`
              : html`<dile-lucide-icon-maximize></dile-lucide-icon-maximize>`}
          </button>
        ` : ''}
        ${showCopy ? html`
          <button class="Copy-button" @click="${this._onCopyClick}" ?disabled=${!ready} aria-label="${this._copyLabel()}">
            ${this._copied
              ? html`<dile-lucide-icon-check></dile-lucide-icon-check>`
              : html`<dile-lucide-icon-copy></dile-lucide-icon-copy>`}
          </button>
        ` : ''}
        ${!this.hideShare && this._canShare ? html`
          <button class="Share-button" @click="${this._onShareClick}" ?disabled=${!ready} aria-label="${t.share}">
            <dile-lucide-icon-share-2></dile-lucide-icon-share-2>
          </button>
        ` : ''}
        ${!this._showDownloadButton() ? '' : html`
          <button @click="${this.download}" aria-label="${t.download}">
            <dile-lucide-icon-download></dile-lucide-icon-download>
          </button>
        `}
      </div>
      <div
        class="Canvas-wrapper ${this._pannable ? 'is-pannable' : ''} ${this._panning ? 'is-panning' : ''} ${this.loading || this.errorMessage ? 'has-notice' : ''}"
        tabindex="0"
        @pointerdown=${this._onPanStart}
        @pointermove=${this._onPanMove}
        @pointerup=${this._onPanEnd}
        @pointercancel=${this._onPanEnd}
        @lostpointercapture=${this._onPanEnd}
        @scroll=${this._onScroll}
      >
        ${this.loading ? html`<p class="Notice" role="status" aria-live="polite" aria-atomic="true">${this._loadingText()}</p>` : ''}
        ${this.errorMessage ? html`<p class="Notice Notice--error" role="status" aria-live="polite" aria-atomic="true">${this.errorMessage}</p>` : ''}
        ${this.renderViewerContent()}
      </div>
    `;
  }

  /**
   * Toolbar content before the spacer (page navigation, rotation...).
   * @protected
   */
  renderToolbarStart() {
    return '';
  }

  /**
   * Toolbar buttons after the zoom buttons.
   * @protected
   */
  renderToolbarEnd() {
    return '';
  }

  /**
   * Content of the canvas area. Hide it while `loading` or with `errorMessage`.
   * @protected
   */
  renderViewerContent() {
    return '';
  }
}

/** Whether the browser has the Web Share API with files (`navigator.share()` and `navigator.canShare()`). */
function shareSupported() {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
}
