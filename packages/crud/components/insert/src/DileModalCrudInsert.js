import { DileCrudInsert } from './DileCrudInsert.js';
import { DileModalCrudOperationsMixin } from '../../../lib/DileModalCrudOperationsMixin.js';

/**
 * `dile-crud-insert` inside a modal: it renders a button that opens a `dile-modal` with the insert form.
 * @omitinherited cssprop --dile-crud-h1-*
 */
export class DileModalCrudInsert extends DileModalCrudOperationsMixin(DileCrudInsert) {
  
}