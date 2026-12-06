import { DileViewer } from "./src/DileViewer.js";

if (!customElements.get("dile-viewer")) {
  window.customElements.define("dile-viewer", DileViewer);
}
