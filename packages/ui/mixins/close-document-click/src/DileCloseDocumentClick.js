// Parent of a node as it is rendered: the slot it is assigned to, its parent node or the host of its shadow root.
function flatParent(node) {
  return node?.assignedSlot || node?.parentNode || node?.host;
}

// True when node is inside ancestor, crossing shadow roots and slots.
function isComposedAncestor(ancestor, node) {
  let current = flatParent(node);
  while (current) {
    if (current === ancestor) {
      return true;
    }
    current = flatParent(current);
  }
  return false;
}

/**
 * Mixin that closes the component when the user clicks anywhere in the document.
 * A single `click` listener on `document` is shared by every connected element
 * that uses the mixin, and it calls `closeFromDocumentClick()` on each of them.
 *
 * The component must implement a `close()` method.
 */
export const DileCloseDocumentClick = (SuperClass) =>
  class extends SuperClass {

    static closeDocumentHandler = null;

    constructor() {
      super()
      if(!DileCloseDocumentClick.elements) {
        DileCloseDocumentClick.elements = [];
      }
    }

    connectedCallback() {
      super.connectedCallback();
      if (!DileCloseDocumentClick.elements?.length) {
        if (!DileCloseDocumentClick.closeDocumentHandler) {
          DileCloseDocumentClick.closeDocumentHandler = () => {
            if(DileCloseDocumentClick.elements) {
              for (let ele of DileCloseDocumentClick.elements) {
                ele.closeFromDocumentClick();
              }
            }
          };
        }
        document.addEventListener("click", DileCloseDocumentClick.closeDocumentHandler);
      }
      DileCloseDocumentClick.elements.push(this);
    }

    disconnectedCallback() {
      super.disconnectedCallback();
      DileCloseDocumentClick.elements = DileCloseDocumentClick.elements.filter(
        (item) => item != this
      );
      if (DileCloseDocumentClick.elements.length == 0) {
        document.removeEventListener("click", DileCloseDocumentClick.closeDocumentHandler);
      }
    }

    /**
     * Closes all the connected elements that use this mixin, this one included.
     */
    closeAll() {
      if(DileCloseDocumentClick.elements) {
        for (let ele of DileCloseDocumentClick.elements) {
          ele.close();
        }
      }
    }

    /**
     * Closes the other connected elements that use this mixin (not this one).
     *
     * Elements that contain this one are kept opened, so an overlay opened inside another
     * (a menu inside a popover) does not close its parent. Elements with a truthy
     * `allowMultiple` property are out of the exclusivity and are also kept opened.
     */
    closeOthers() {
      DileCloseDocumentClick.elements.forEach((item) => {
        if (item != this && !item.allowMultiple && !isComposedAncestor(item, this)) {
          item.close();
        }
      });
    }

    /**
     * Close requested by a click in the document. Calls `close()` by default.
     * Override it to ignore these closes in some states, as `DileOverlay` does
     * while the overlay is opening.
     */
    closeFromDocumentClick() {
      this.close();
    }

    /**
     * Closes the component. The mixin's version only logs a warning: the component
     * must override it with its own closing behavior.
     */
    close() {
      console.log(
        "DileCloseDocumentClick needs a close() method in the component"
      );
    }
  };
