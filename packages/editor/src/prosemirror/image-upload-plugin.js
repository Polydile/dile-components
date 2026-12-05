import { Plugin, PluginKey } from "prosemirror-state";
import { Decoration, DecorationSet } from "prosemirror-view";
import { schema } from "prosemirror-markdown";

export const imageUploadKey = new PluginKey('dileEditorImageUpload');

/**
 * Image files of a paste or drop event.
 * @param {DataTransfer | null} dataTransfer
 * @returns {File[]}
 */
export function imageFiles(dataTransfer) {
  return [...(dataTransfer?.files || [])].filter(file => /^image\//.test(file.type));
}

/**
 * Uploads pasted and dropped image files and inserts the images with the URLs returned by the upload.
 * While a file is uploading, a placeholder widget marks the place of the image, and the place follows
 * the edits made meanwhile. Without an uploader, the files are ignored (the default behavior).
 *
 * The plugin also exposes the upload to the image dialog: see `getImageUpload()`.
 *
 * @param {{
 *   uploadImage: (file: File) => Promise<{ src: string, alt?: string } | null>,
 *   enabled: () => boolean,
 *   uploadingText?: () => string,
 * }} options - `uploadImage` uploads a file (`null` when the upload was cancelled; it rejects on
 *   errors), `enabled` tells whether uploads are available (an uploader is set and the editor is editable).
 */
export const imageUploadPlugin = ({ uploadImage, enabled, uploadingText = () => '' }) => new Plugin({
  key: imageUploadKey,
  uploadImage,
  enabled,
  state: {
    init() {
      return DecorationSet.empty;
    },
    apply(tr, set) {
      set = set.map(tr.mapping, tr.doc);
      const action = tr.getMeta(imageUploadKey);
      if (action?.add) {
        const widget = document.createElement('span');
        widget.className = 'dile-editor-uploading';
        widget.setAttribute('role', 'status');
        widget.textContent = action.add.text;
        const decoration = Decoration.widget(action.add.pos, widget, { id: action.add.id });
        set = set.add(tr.doc, [decoration]);
      } else if (action?.remove) {
        set = set.remove(set.find(null, null, spec => spec.id == action.remove.id));
      }
      return set;
    },
  },
  props: {
    decorations(state) {
      return this.getState(state);
    },
    handlePaste(view, event) {
      const files = imageFiles(event.clipboardData);
      if (!files.length || !enabled()) {
        return false;
      }
      event.preventDefault();
      uploadFiles(view, files, view.state.selection.from, uploadImage, uploadingText, true);
      return true;
    },
    handleDrop(view, event) {
      const files = imageFiles(event.dataTransfer);
      if (!files.length || !enabled()) {
        return false;
      }
      event.preventDefault();
      const coords = view.posAtCoords({ left: event.clientX, top: event.clientY });
      const pos = coords ? coords.pos : view.state.selection.from;
      uploadFiles(view, files, pos, uploadImage, uploadingText, false);
      return true;
    },
  },
});

let uploadId = 0;

/**
 * Starts the upload of the files, each with a placeholder at `pos`.
 * @private
 */
function uploadFiles(view, files, pos, uploadImage, uploadingText, replaceSelection) {
  let tr = view.state.tr;
  if (replaceSelection && !tr.selection.empty) {
    tr.deleteSelection();
    pos = tr.selection.from;
  }
  const uploads = files.map(file => ({ file, id: `upload-${++uploadId}` }));
  uploads.forEach(({ id }) => {
    tr.setMeta(imageUploadKey, { add: { id, pos, text: uploadingText() } });
    view.dispatch(tr);
    tr = view.state.tr;
  });
  uploads.forEach(({ file, id }) => {
    uploadImage(file).then(image => {
      finishUpload(view, id, image);
    }, () => {
      finishUpload(view, id, null);
    });
  });
}

/**
 * Replaces the placeholder with the image, or removes it when there is no image.
 * @private
 */
function finishUpload(view, id, image) {
  if (view.isDestroyed) {
    return;
  }
  const set = imageUploadKey.getState(view.state);
  const found = set.find(null, null, spec => spec.id == id)[0];
  if (!found) {
    return;
  }
  const tr = view.state.tr.setMeta(imageUploadKey, { remove: { id } });
  if (image?.src) {
    const node = schema.nodes.image.create({ src: image.src, alt: image.alt || null, title: image.title || null });
    tr.replaceWith(found.from, found.from, node);
  }
  view.dispatch(tr);
}

/**
 * The image upload of the editor of a view, for dialogs: a function `(file) => Promise<{ src, alt } | null>`,
 * or `null` when uploads are not available (no uploader is set, or the editor is not editable).
 * @param {import('prosemirror-view').EditorView} view
 */
export function getImageUpload(view) {
  if (!view?.state?.plugins) {
    return null;
  }
  const plugin = imageUploadKey.get(view.state);
  if (!plugin || !plugin.spec.enabled()) {
    return null;
  }
  return plugin.spec.uploadImage;
}
