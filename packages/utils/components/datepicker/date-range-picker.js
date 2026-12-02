import './calendar.js';
import { DileDateRangePicker } from "./src/DileDateRangePicker.js";

if (!customElements.get("dile-date-range-picker")) {
  window.customElements.define("dile-date-range-picker", DileDateRangePicker);
}
