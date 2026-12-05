import { Plugin } from "prosemirror-state";

export const toolbarElement = 'dile-editor-toolbar';

export const menuPlugin = (menuConfig, additionalCommands, language) => new Plugin({
  view(editorView) {
    let toolbar;
    if (!editorView.dom.parentElement.querySelector(toolbarElement)) {
      toolbar = document.createElement(toolbarElement);
      toolbar.setAttribute('part', 'toolbar');
      toolbar.menuConfig = menuConfig;
      toolbar.editorView = editorView;
      toolbar.additionalCommands = additionalCommands;
      toolbar.language = language;
      editorView.dom.parentNode.insertBefore(toolbar, editorView.dom);
    } else {
      toolbar = editorView.dom.parentElement.querySelector(toolbarElement);
    }
    return {
      update() {
        toolbar.reviewActiveElements();
      }
    };
  }
});