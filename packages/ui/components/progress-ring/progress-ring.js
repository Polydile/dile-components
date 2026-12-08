import { DileProgressRing } from "./src/DileProgressRing.js";

if (!customElements.get("dile-progress-ring")) {
  window.customElements.define("dile-progress-ring", DileProgressRing);
}
