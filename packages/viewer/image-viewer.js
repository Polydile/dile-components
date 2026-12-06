import { DileImageViewer } from "./src/DileImageViewer.js";

if (!customElements.get("dile-image-viewer")) {
  window.customElements.define("dile-image-viewer", DileImageViewer);
}
