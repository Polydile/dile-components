import { DileCrudImageLibrary } from './src/DileCrudImageLibrary.js';
if (!customElements.get('dile-crud-image-library')) {
  customElements.define('dile-crud-image-library', DileCrudImageLibrary);
}
