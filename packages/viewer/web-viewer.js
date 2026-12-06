import { DileWebViewer } from "./src/DileWebViewer.js";

if (!customElements.get("dile-web-viewer")) {
  window.customElements.define("dile-web-viewer", DileWebViewer);
}
