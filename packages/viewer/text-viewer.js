import { DileTextViewer } from "./src/DileTextViewer.js";

if (!customElements.get("dile-text-viewer")) {
  window.customElements.define("dile-text-viewer", DileTextViewer);
}
