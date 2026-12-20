import { LitElement, html, css } from 'lit';
import { formStyles } from '../../../styles/form-styles.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/pages/pages.js';
import '@dile/iconlib/material-icons/edit.js';
import { DileCrudMixin } from '../../../lib/DileCrudMixin.js';
import '../../crud/crud.js';
import '../../detail/crud-detail.js';
import '../../update/crud-update.js';
import '../../action/crud-actions.js';
import '../../action/crud-single-actions.js';
import '../../action/crud-delete-action.js';
import { DileI18nMixin } from '../../../lib/DileI18nMixin.js';
import { crudStyles } from '../../../styles/crud-styles.js';

/**
 * Page of a single record of a REST resource, configured with a resource `config` object: it shows
 * the record detail (`dile-crud-detail`), an edit button, the direct and batch actions, the single
 * actions card, optional action groups and the relations template. `layout` chooses a stacked or a sidebar layout.
 *
 * The events of its inner CRUD components bubble out of it (see also `dile-crud-detail`,
 * `dile-crud-update` and `dile-crud-single-actions`).
 *
 * @fires crud-item-detail-loaded - From the inner detail, when the record is loaded. Bubbles and is composed. `detail`: `{ element, previousDetail }`: the record and the full `ajax-success` detail.
 * @fires crud-item-detail-load-error - From the inner detail, when loading the record fails. Bubbles and is composed. `detail`: the `ajax-error` detail of `dile-ajax`: `{ message, data, errors, status }`.
 * @fires crud-update-success - From the update modal, when the record is updated. Bubbles and is composed. `detail`: the `save-success` detail of `dile-ajax-form`: `{ data, msg, previousDetail }`.
 * @fires crud-action-requested - From the inner actions, when the user opens an action form. Bubbles and is composed. `detail`: `{ action }`: the name of the action.
 * @fires crud-action-start - From the inner actions, when an action is sent to the server. Bubbles and is composed. `detail`: `{ action, actionIds }`.
 * @fires crud-action-success - From the inner actions, when an action succeeds. Bubbles and is composed. `detail`: `{ msg, action, data }`: the server message, the name of the action and the extra data of the response.
 * @fires crud-action-error - From the inner actions, when an action fails on the server. Bubbles and is composed. `detail`: `{ msg, errors }`: the server message and the validation errors `{ field: message }`.
 * @fires crud-action-invalid - From the inner actions, when an action form is not valid. Bubbles and is composed. `detail`: `{ action, errors }`.
 * @cssprop --dile-primary-dark-color - Background color of the actions bar. Defaults to `#d7d353`.
 * @cssprop [--dile-crud-list-options-font-size=1rem] - Font size of the edit, direct action and "Actions" buttons.
 * @cssprop [--dile-crud-list-options-font-weight=bold] - Font weight of the edit, direct action and "Actions" buttons.
 * @cssprop [--dile-crud-list-options-text-transform=none] - Text transform of the edit, direct action and "Actions" buttons.
 * @cssprop [--dile-crud-list-options-letter-spacing=0] - Letter spacing of the edit, direct action and "Actions" buttons.
 * @cssprop [--dile-crud-list-options-padding-y=0.5rem] - Vertical padding of the edit, direct action and "Actions" buttons.
 * @cssprop [--dile-crud-list-options-padding-x=0.8rem] - Horizontal padding of the edit, direct action and "Actions" buttons.
 * @cssprop --dile-crud-direct-action-background-color - Background color of the direct action buttons. Defaults to `--dile-button-background-color`, then `--dile-primary-color`, then `#7BB93D`.
 * @cssprop --dile-crud-direct-action-text-color - Text color of the direct action buttons. Defaults to `--dile-button-text-color`, then `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-crud-direct-action-border-color - Border color of the direct action buttons. Defaults to `--dile-button-border-color`, then `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop --dile-crud-direct-action-hover-background-color - Background color of the direct action buttons on hover. Defaults to `--dile-button-hover-background-color`, then `--dile-primary-light-color`, then `#f3f3ae`.
 * @cssprop --dile-crud-direct-action-hover-text-color - Text color of the direct action buttons on hover. Defaults to `--dile-button-hover-text-color`, then `--dile-on-primary-light-color`, then `#303030`.
 * @cssprop --dile-crud-direct-action-hover-border-color - Border color of the direct action buttons on hover. Defaults to `--dile-button-hover-border-color`, then `--dile-primary-color`, then `#666666`.
 * @cssprop --dile-crud-direct-action-font-size - Font size of the direct action buttons, when `--dile-crud-list-options-font-size` is not set. Defaults to `--dile-button-font-size`, then `1rem`.
 * @cssprop --dile-crud-direct-action-font-weight - Font weight of the direct action buttons, when `--dile-crud-list-options-font-weight` is not set. Defaults to `--dile-button-font-weight`, then `bold`.
 * @cssprop [--dile-crud-direct-action-text-transform=none] - Text transform of the direct action buttons, when `--dile-crud-list-options-text-transform` is not set. Like the other action buttons, they do not take the outer `--dile-button-text-transform`.
 * @cssprop [--dile-crud-single-gap=1.5rem] - Gap between the detail and the actions column (sidebar layout).
 * @cssprop [--dile-crud-single-sidebar-width=18rem] - Width of the actions column (sidebar layout).
 * @cssprop [--dile-crud-single-sidebar-gap=1rem] - Gap between the blocks of the actions column (sidebar layout).
 * @cssprop [--dile-crud-single-sidebar-actions-padding=1rem] - Padding of the actions bar (sidebar layout).
 * @cssprop [--dile-crud-single-sidebar-actions-border-radius=0.5rem] - Border radius of the actions bar (sidebar layout).
 * @cssprop --dile-crud-single-sidebar-actions-background-color - Background color of the actions bar (sidebar layout). Defaults to `--dile-primary-dark-color`, then `#d7d353`.
 * @cssprop [--dile-crud-single-groups-min-width=16rem] - Minimum width of each action group column (stacked layout).
 * @cssprop [--dile-crud-single-groups-gap=1rem] - Gap between action groups.
 * @cssprop [--dile-crud-single-group-buttons-gap=0.6rem] - Gap between the buttons of an action group.
 * @cssprop [--dile-crud-single-group-padding=1rem] - Padding of an action group.
 * @cssprop [--dile-crud-single-group-border-radius=0.5rem] - Border radius of an action group. In the sidebar layout, also of the detail.
 * @cssprop --dile-crud-single-group-background-color - Background color of an action group. In the sidebar layout, also of the detail. Defaults to `--dile-background-color`, then `#fff`.
 * @cssprop --dile-crud-single-group-text-color - Text color of an action group. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-crud-single-group-border - Border of an action group. In the sidebar layout, also of the detail. Defaults to `1px solid` with an 8% tint of `--dile-on-background-color` (`#000`).
 * @cssprop [--dile-crud-single-group-box-shadow=0 1px 3px rgba(0, 0, 0, 0.08)] - Box shadow of an action group. In the sidebar layout, also of the detail.
 * @cssprop [--dile-crud-single-group-title-font-size=1.25rem] - Font size of the title of an action group.
 * @cssprop [--dile-crud-single-group-title-font-weight=400] - Font weight of the title of an action group.
 * @cssprop [--dile-crud-single-group-title-color=inherit] - Color of the title of an action group.
 * @cssprop [--dile-crud-single-group-action-font-size=1rem] - Font size of the grouped action buttons.
 * @cssprop [--dile-crud-single-group-action-font-weight=normal] - Font weight of the grouped action buttons.
 * @cssprop [--dile-crud-single-group-action-border-radius=0.5rem] - Border radius of the grouped action buttons.
 * @cssprop [--dile-crud-single-group-action-border-width=1px] - Border width of the grouped action buttons.
 * @cssprop [--dile-crud-single-group-action-padding-y=0.6rem] - Vertical padding of the grouped action buttons.
 * @cssprop [--dile-crud-single-group-action-padding-x=0.8rem] - Horizontal padding of the grouped action buttons.
 * @cssprop [--dile-crud-single-group-action-justify-content=center] - Alignment of the content of the grouped action buttons and, in the sidebar layout, of every button of the actions column.
 * @cssprop [--dile-crud-single-group-action-text-align=center] - Alignment of the wrapped label lines of the same buttons.
 * @cssprop --dile-crud-single-group-action-text-transform - Text transform of the grouped action buttons and, in the sidebar layout, of the edit, direct action and "Actions" buttons. Defaults to `--dile-button-text-transform` (grouped buttons) or `--dile-crud-list-options-text-transform` (column buttons), then `none`.
 * @cssprop --dile-crud-single-action-primary-background-color - Background color of the grouped action buttons of the `primary` variant. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop --dile-crud-single-action-primary-text-color - Text and icon color of the grouped action buttons of the `primary` variant. Defaults to `--dile-on-primary-color`, then `#fff`.
 * @cssprop --dile-crud-single-action-primary-border-color - Border color of the grouped action buttons of the `primary` variant. Defaults to `--dile-primary-color`, then `#7BB93D`.
 * @cssprop --dile-crud-single-action-primary-hover-background-color - Background color on hover of the grouped action buttons of the `primary` variant. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop --dile-crud-single-action-primary-hover-text-color - Text and icon color on hover of the grouped action buttons of the `primary` variant. Defaults to `--dile-on-primary-dark-color`, then `#fff`.
 * @cssprop --dile-crud-single-action-primary-hover-border-color - Border color on hover of the grouped action buttons of the `primary` variant. Defaults to `--dile-primary-dark-color`, then `#12354d`.
 * @cssprop [--dile-crud-single-action-outline-background-color=transparent] - Background color of the grouped action buttons of the `outline` variant.
 * @cssprop --dile-crud-single-action-outline-text-color - Text and icon color of the grouped action buttons of the `outline` variant. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop [--dile-crud-single-action-outline-border-color=currentColor] - Border color of the grouped action buttons of the `outline` variant.
 * @cssprop --dile-crud-single-action-outline-hover-background-color - Background color on hover of the grouped action buttons of the `outline` variant. Defaults to a 5% tint of `--dile-on-background-color` (`#000`).
 * @cssprop --dile-crud-single-action-outline-hover-text-color - Text and icon color on hover of the grouped action buttons of the `outline` variant. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-crud-single-action-outline-hover-border-color - Border color on hover of the grouped action buttons of the `outline` variant. Defaults to `--dile-on-background-color`, then `#303030`.
 * @cssprop --dile-crud-single-action-danger-background-color - Background color of the grouped action buttons of the `danger` variant. Defaults to a 15% tint of `--dile-danger-color` (`#e31e1b`).
 * @cssprop --dile-crud-single-action-danger-text-color - Text and icon color of the grouped action buttons of the `danger` variant. Defaults to `--dile-danger-color`, then `#e31e1b`.
 * @cssprop --dile-crud-single-action-danger-border-color - Border color of the grouped action buttons of the `danger` variant. Defaults to a 40% tint of `--dile-danger-color` (`#e31e1b`).
 * @cssprop --dile-crud-single-action-danger-hover-background-color - Background color on hover of the grouped action buttons of the `danger` variant. Defaults to `--dile-danger-color`, then `#e31e1b`.
 * @cssprop --dile-crud-single-action-danger-hover-text-color - Text and icon color on hover of the grouped action buttons of the `danger` variant. Defaults to `--dile-on-danger-color`, then `#fff`.
 * @cssprop --dile-crud-single-action-danger-hover-border-color - Border color on hover of the grouped action buttons of the `danger` variant. Defaults to `--dile-danger-color`, then `#e31e1b`.
 * @cssprop --dile-primary-color - Theme color of the primary grouped buttons and the direct action buttons.
 * @cssprop --dile-on-primary-color - Theme text color of the primary grouped buttons and the direct action buttons.
 * @cssprop --dile-primary-light-color - Theme color of the direct action buttons on hover.
 * @cssprop --dile-on-primary-light-color - Theme text color of the direct action buttons on hover.
 * @cssprop --dile-on-primary-dark-color - Theme text color of the primary grouped buttons on hover.
 * @cssprop --dile-danger-color - Theme color of the danger grouped buttons.
 * @cssprop --dile-on-danger-color - Theme text color of the danger grouped buttons on hover.
 * @cssprop --dile-background-color - Theme background color of the action groups and the update modal.
 * @cssprop --dile-on-background-color - Theme text color of the action groups, the outline grouped buttons and the update modal.
 */
export class DileCrudSingle extends DileI18nMixin(DileCrudMixin(LitElement)) {
  static styles = [
    formStyles,
    css`
      :host {
          display: block;
          /* Values received from outside, captured here so inner elements can use
             them as fallbacks while reassigning the same variables. */
          --_dile-crud-single-outer-button-text-transform: var(--dile-button-text-transform, none);
          --_dile-crud-single-outer-button-background-color: var(--dile-button-background-color, var(--dile-primary-color, #7BB93D));
          --_dile-crud-single-outer-button-text-color: var(--dile-button-text-color, var(--dile-on-primary-color, #fff));
          --_dile-crud-single-outer-button-border-color: var(--dile-button-border-color, var(--dile-primary-dark-color, #12354d));
          --_dile-crud-single-outer-button-hover-background-color: var(--dile-button-hover-background-color, var(--dile-primary-light-color, #f3f3ae));
          --_dile-crud-single-outer-button-hover-text-color: var(--dile-button-hover-text-color, var(--dile-on-primary-light-color, #303030));
          --_dile-crud-single-outer-button-hover-border-color: var(--dile-button-hover-border-color, var(--dile-primary-color, #666666));
          --_dile-crud-single-outer-button-icon-color: var(--dile-button-icon-color);
          --_dile-crud-single-outer-button-icon-hover-color: var(--dile-button-icon-hover-color);
          --_dile-crud-single-outer-button-font-size: var(--dile-button-font-size, 1rem);
          --_dile-crud-single-outer-button-font-weight: var(--dile-button-font-weight, bold);
          --_dile-crud-single-outer-list-options-text-transform: var(--dile-crud-list-options-text-transform);
      }
      main.elcontainer {
          margin-bottom: 1.5rem;
      }
      .actions {
          background-color: var(--dile-primary-dark-color, #d7d353);
          padding: 0.5rem;
          display: flex;
          justify-content: flex-end;
          align-items: center;
          margin-bottom: 0.5rem;
      }
      .action-controller {
          margin-left: 0.5rem;
      }
      dile-button.edit-action {
        --dile-button-font-size: var(--dile-crud-list-options-font-size, 1rem);
        --dile-button-font-weight: var(--dile-crud-list-options-font-weight, bold);
        --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
        --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
        --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
        --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
      }
      dile-button.action-controller {
        --dile-button-font-size: var(--dile-crud-list-options-font-size, 1rem);
        --dile-button-font-weight: var(--dile-crud-list-options-font-weight, bold);
        --dile-button-text-transform: var(--dile-crud-list-options-text-transform, none);
        --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
        --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
        --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
      }
      dile-button.action-controller {
        --dile-button-background-color: var(--dile-crud-direct-action-background-color, var(--_dile-crud-single-outer-button-background-color));
        --dile-button-text-color: var(--dile-crud-direct-action-text-color, var(--_dile-crud-single-outer-button-text-color));
        --dile-button-border-color: var(--dile-crud-direct-action-border-color, var(--_dile-crud-single-outer-button-border-color));
        --dile-button-hover-background-color: var(--dile-crud-direct-action-hover-background-color, var(--_dile-crud-single-outer-button-hover-background-color));
        --dile-button-hover-text-color: var(--dile-crud-direct-action-hover-text-color, var(--_dile-crud-single-outer-button-hover-text-color));
        --dile-button-hover-border-color: var(--dile-crud-direct-action-hover-border-color, var(--_dile-crud-single-outer-button-hover-border-color));
        --dile-button-icon-color: var(--dile-crud-direct-action-text-color, var(--_dile-crud-single-outer-button-icon-color));
        --dile-button-icon-hover-color: var(--dile-crud-direct-action-hover-text-color, var(--_dile-crud-single-outer-button-icon-hover-color));
        --dile-button-font-size: var(--dile-crud-list-options-font-size, var(--dile-crud-direct-action-font-size, var(--_dile-crud-single-outer-button-font-size)));
        --dile-button-font-weight: var(--dile-crud-list-options-font-weight, var(--dile-crud-direct-action-font-weight, var(--_dile-crud-single-outer-button-font-weight)));
        --dile-button-text-transform: var(--dile-crud-list-options-text-transform, var(--dile-crud-direct-action-text-transform, none));
        --dile-button-letter-spacing: var(--dile-crud-list-options-letter-spacing, 0);
        --dile-button-padding-y: var(--dile-crud-list-options-padding-y, 0.5rem);
        --dile-button-padding-x: var(--dile-crud-list-options-padding-x, 0.8rem);
      }
      .statscontainer {
          margin: 0 1rem;
      }

      /* Sidebar layout */
      .sidebar-container {
          container-type: inline-size;
          container-name: dile-crud-single;
          margin-bottom: 1.5rem;
      }
      .sidebar-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: var(--dile-crud-single-gap, 1.5rem);
          align-items: start;
      }
      @container dile-crud-single (min-width: 48rem) {
          .sidebar-layout {
              grid-template-columns: minmax(0, 1fr) var(--dile-crud-single-sidebar-width, 18rem);
          }
      }
      .sidebar-layout main.elcontainer {
          margin-bottom: 0;
          min-width: 0;
          /* The detail takes the look of the action group cards. These are fallbacks
             read by dile-crud-detail: the app's --dile-crud-detail-data-* still win. */
          --dile-crud-single-detail-background-color: var(--dile-crud-single-group-background-color, var(--dile-background-color, #fff));
          --dile-crud-single-detail-border: var(--dile-crud-single-group-border, 1px solid color-mix(in srgb, var(--dile-on-background-color, #000) 8%, transparent));
          --dile-crud-single-detail-box-shadow: var(--dile-crud-single-group-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.08));
          --dile-crud-single-detail-border-radius: var(--dile-crud-single-group-border-radius, 0.5rem);
      }
      aside.sidebar {
          display: flex;
          flex-direction: column;
          gap: var(--dile-crud-single-sidebar-gap, 1rem);
          min-width: 0;
      }
      aside.sidebar .actions {
          flex-direction: column;
          align-items: stretch;
          gap: 0.5rem;
          margin-bottom: 0;
          padding: var(--dile-crud-single-sidebar-actions-padding, 1rem);
          border-radius: var(--dile-crud-single-sidebar-actions-border-radius, 0.5rem);
          background-color: var(--dile-crud-single-sidebar-actions-background-color, var(--dile-primary-dark-color, #d7d353));
          --dile-button-width: 100%;
          /* Inherited by every button in the column, including the dile-button
             rendered by dile-crud-list-options inside dile-crud-actions. */
          --dile-button-justify-content: var(--dile-crud-single-group-action-justify-content, center);
          --dile-button-text-align: var(--dile-crud-single-group-action-text-align, center);
          /* Edit, direct actions and the "Actions" menu read --dile-crud-list-options-text-transform.
             Assigned here (not --dile-button-text-transform) so it does not reach the
             buttons of the batch actions dropdown or its confirm modal. */
          --dile-crud-list-options-text-transform: var(--dile-crud-single-group-action-text-transform, var(--_dile-crud-single-outer-list-options-text-transform));
      }
      aside.sidebar .action-controller {
          margin-left: 0;
      }
      aside.sidebar dile-crud-single-actions {
          --dile-crud-single-actions-columns: 1fr;
          --dile-crud-single-actions-card-margin-bottom: 0;
      }

      /* Action groups */
      .action-groups {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(var(--dile-crud-single-groups-min-width, 16rem), 1fr));
          gap: var(--dile-crud-single-groups-gap, 1rem);
          align-items: start;
          margin-bottom: 1.5rem;
      }
      aside.sidebar .action-groups {
          grid-template-columns: minmax(0, 1fr);
          margin-bottom: 0;
      }
      .action-group {
          display: flex;
          flex-direction: column;
          gap: var(--dile-crud-single-group-buttons-gap, 0.6rem);
          padding: var(--dile-crud-single-group-padding, 1rem);
          border-radius: var(--dile-crud-single-group-border-radius, 0.5rem);
          background-color: var(--dile-crud-single-group-background-color, var(--dile-background-color, #fff));
          color: var(--dile-crud-single-group-text-color, var(--dile-on-background-color, #303030));
          border: var(--dile-crud-single-group-border, 1px solid color-mix(in srgb, var(--dile-on-background-color, #000) 8%, transparent));
          box-shadow: var(--dile-crud-single-group-box-shadow, 0 1px 3px rgba(0, 0, 0, 0.08));
      }
      .action-group-title {
          margin: 0 0 0.25rem 0;
          font-size: var(--dile-crud-single-group-title-font-size, 1.25rem);
          font-weight: var(--dile-crud-single-group-title-font-weight, 400);
          color: var(--dile-crud-single-group-title-color, inherit);
      }
      .group-action {
          display: block;
          --dile-button-width: 100%;
          --dile-button-font-size: var(--dile-crud-single-group-action-font-size, 1rem);
          --dile-button-font-weight: var(--dile-crud-single-group-action-font-weight, normal);
          --dile-button-border-radius: var(--dile-crud-single-group-action-border-radius, 0.5rem);
          --dile-button-border-width: var(--dile-crud-single-group-action-border-width, 1px);
          --dile-button-padding-y: var(--dile-crud-single-group-action-padding-y, 0.6rem);
          --dile-button-padding-x: var(--dile-crud-single-group-action-padding-x, 0.8rem);
          --dile-button-justify-content: var(--dile-crud-single-group-action-justify-content, center);
          --dile-button-text-align: var(--dile-crud-single-group-action-text-align, center);
          --dile-button-text-transform: var(--dile-crud-single-group-action-text-transform, var(--_dile-crud-single-outer-button-text-transform));
      }
      .group-action.variant-primary {
          --dile-button-background-color: var(--dile-crud-single-action-primary-background-color, var(--dile-primary-color, #7BB93D));
          --dile-button-text-color: var(--dile-crud-single-action-primary-text-color, var(--dile-on-primary-color, #fff));
          --dile-button-border-color: var(--dile-crud-single-action-primary-border-color, var(--dile-primary-color, #7BB93D));
          --dile-button-hover-background-color: var(--dile-crud-single-action-primary-hover-background-color, var(--dile-primary-dark-color, #12354d));
          --dile-button-hover-text-color: var(--dile-crud-single-action-primary-hover-text-color, var(--dile-on-primary-dark-color, #fff));
          --dile-button-hover-border-color: var(--dile-crud-single-action-primary-hover-border-color, var(--dile-primary-dark-color, #12354d));
          --dile-button-icon-color: var(--dile-button-text-color);
          --dile-button-icon-hover-color: var(--dile-button-hover-text-color);
      }
      .group-action.variant-outline {
          --dile-button-background-color: var(--dile-crud-single-action-outline-background-color, transparent);
          --dile-button-text-color: var(--dile-crud-single-action-outline-text-color, var(--dile-on-background-color, #303030));
          --dile-button-border-color: var(--dile-crud-single-action-outline-border-color, currentColor);
          --dile-button-hover-background-color: var(--dile-crud-single-action-outline-hover-background-color, color-mix(in srgb, var(--dile-on-background-color, #000) 5%, transparent));
          --dile-button-hover-text-color: var(--dile-crud-single-action-outline-hover-text-color, var(--dile-on-background-color, #303030));
          --dile-button-hover-border-color: var(--dile-crud-single-action-outline-hover-border-color, var(--dile-on-background-color, #303030));
          --dile-button-icon-color: var(--dile-button-text-color);
          --dile-button-icon-hover-color: var(--dile-button-hover-text-color);
      }
      .group-action.variant-danger {
          --dile-button-background-color: var(--dile-crud-single-action-danger-background-color, color-mix(in srgb, var(--dile-danger-color, #e31e1b) 15%, transparent));
          --dile-button-text-color: var(--dile-crud-single-action-danger-text-color, var(--dile-danger-color, #e31e1b));
          --dile-button-border-color: var(--dile-crud-single-action-danger-border-color, color-mix(in srgb, var(--dile-danger-color, #e31e1b) 40%, transparent));
          --dile-button-hover-background-color: var(--dile-crud-single-action-danger-hover-background-color, var(--dile-danger-color, #e31e1b));
          --dile-button-hover-text-color: var(--dile-crud-single-action-danger-hover-text-color, var(--dile-on-danger-color, #fff));
          --dile-button-hover-border-color: var(--dile-crud-single-action-danger-hover-border-color, var(--dile-danger-color, #e31e1b));
          --dile-button-icon-color: var(--dile-button-text-color);
          --dile-button-icon-hover-color: var(--dile-button-hover-text-color);
      }
    `
  ];

  static get properties() {
    return {
      /** Resource configuration object (see the resource config docs of `@dile/crud`). */
      config: { type: Object },
      /** Id of the record shown. Nothing is rendered while it is empty. */
      relatedId: { type: String },
      /** The loaded record. It is set when the detail loads and passed to the actions and the relations template. */
      element: { type: Object },
      /** Ids the actions apply to: an array with `relatedId`. It is set from `relatedId`. */
      actionIds: { type: Array },
      /**
       * Visual layout: `"stacked"` (detail, then the actions bar and the actions card below) or
       * `"sidebar"` (detail on the left and a column with the actions on the right).
       * When not set, `config.customization.singleLayout` is used, then `"stacked"`. Reflected as an attribute.
       */
      layout: { type: String, reflect: true },
    };
  }

  constructor() {
    super();
    this.actionIds = [];
  }

  /** @private The layout in use. */
  get computedLayout() {
    const layout = this.layout || this.config?.customization?.singleLayout;
    return DileCrudSingle.layouts.includes(layout) ? layout : 'stacked';
  }

  /** @private List actions (batch menu or dispatcher) take the full width of the column in the sidebar layout. */
  get fullWidthActions() {
    return this.computedLayout === 'sidebar';
  }

  static get layouts() {
    return ['stacked', 'sidebar'];
  }

  firstUpdated() {
    super.firstUpdated();
    this.actionIds = [this.relatedId];
  }

  updated(changedProperties) {
    if (changedProperties.has('relatedId')) {
      this.actionIds = [this.relatedId];
    }
  }

  render() {
    return html`
      ${this.relatedId
        ? this.contentTemplate
        : ''
      }
    `
  }

  /** @private Whether the actions bar has any button. */
  get showActionsBar() {
    const c = this.config;
    const hasEdit = !c?.customization?.disableEdit;
    const hasDirectActions = this.ungroupedDirectActionNames.length > 0;
    const hasListActions = !c?.customization?.disableListActionsOnSingleComponent && c?.actions?.list?.length > 0;
    return hasEdit || hasDirectActions || hasListActions;
  }

  /** @private Template of the layout and the relations. */
  get contentTemplate() {
    return html`
      ${this.computedLayout === 'sidebar'
        ? this.sidebarLayoutTemplate
        : this.stackedLayoutTemplate
      }
      ${this.element ? this.config.templates.relations(this.element) : ''}
    `;
  }

  /** @private Template of the stacked layout. */
  get stackedLayoutTemplate() {
    return html`
      <main class="elcontainer">
        ${this.detailTemplate}
        ${this.actionsBarTemplate}
      </main>

      ${this.updateTemplate}
      ${this.actionGroupsTemplate}
      ${this.singleActionsTemplate}
    `;
  }

  /** @private Template of the sidebar layout. */
  get sidebarLayoutTemplate() {
    return html`
      <div class="sidebar-container">
        <div class="sidebar-layout">
          <main class="elcontainer">
            ${this.detailTemplate}
          </main>
          <aside class="sidebar">
            ${this.actionsBarTemplate}
            ${this.actionGroupsTemplate}
            ${this.singleActionsTemplate}
          </aside>
        </div>
      </div>
      ${this.updateTemplate}
    `;
  }

  /** @private Template of the actions bar. */
  get actionsBarTemplate() {
    if (!this.showActionsBar) return '';
    return html`
      <div class="actions" @action-success=${this.actionSuccess}>
          ${!this.config?.customization?.disableEdit ? html`
            <dile-button class="edit-action" icon="material.edit" @click=${this.edit}>
              ${this.startUpdateLabelComputed(this.config.labels.startUpdateAction, this.translations)}
            </dile-button>
          ` : ''}
          ${this.directActionsTemplate}
          ${this.config?.customization?.disableListActionsOnSingleComponent ? '' : this.actionsTemplate}
      </div>
    `;
  }

  /** @private Template of the detail. */
  get detailTemplate() {
    return html`
      <dile-crud-detail
        id="eldetail"
        endpoint="${this.config.endpoint}/${this.relatedId}"
        .itemDetailTemplate=${this.config.templates.detail}
        .responseAdapter=${this.config.responseAdapter}
        @crud-item-detail-loaded=${this.elementLoaded}
      ></dile-crud-detail>
    `
  }

  /** @private Template of the single actions card. */
  get singleActionsTemplate() {
    return html`
      <dile-crud-single-actions
        .actions=${this.config.actions.single}
        .directSingleActions=${[...(this.config.actions.directSingleActions || []), ...this.groupedActionNames]}
        .formActionsTemplate=${this.config.templates.formSingleActions}
        .actionIds=${this.actionIds}
        endpoint=${this.config.endpoint}
        @crud-action-success=${this.actionSuccess}
        language="${this.language}"
        .element=${this.element}
        .responseAdapter=${this.config.responseAdapter}
        .validationSchemas=${this.config.validation?.actions}
        .validationMessages=${this.config.validation?.messages}
      ></dile-crud-single-actions>
    `
  }

  /** @private Template of the direct action buttons. */
  get directActionsTemplate() {
    return this.ungroupedDirectActionNames.map(actionName => {
      const action = (this.config.actions.single || []).find(a => a.name === actionName);
      if (!action) return '';
      if (action.shouldAppear && !action.shouldAppear(this.element)) return '';
      return html`
        <dile-button class="action-controller" @click=${() => this.triggerDirectAction(actionName)}>
          ${action.label}
        </dile-button>
      `;
    });
  }

  /** @private Direct actions not included in a group. */
  get ungroupedDirectActionNames() {
    const grouped = this.groupedActionNames;
    return (this.config?.actions?.directSingleActions || []).filter(name => !grouped.includes(name));
  }

  /** @private Names of the actions included in groups. */
  get groupedActionNames() {
    const groups = this.config?.actions?.singleGroups || [];
    return [...new Set(groups.flatMap(group => group?.actions || []))];
  }

  /** @private The action groups with their visible actions. */
  get actionGroups() {
    const groups = this.config?.actions?.singleGroups || [];
    const singleActions = this.config?.actions?.single || [];
    return groups
      .map(group => ({
        title: group?.title || '',
        actions: (group?.actions || [])
          .map(name => singleActions.find(action => action.name === name))
          .filter(action => action && (!action.shouldAppear || action.shouldAppear(this.element))),
      }))
      .filter(group => group.actions.length > 0);
  }

  static get actionVariants() {
    return ['primary', 'outline', 'danger'];
  }

  /** @private Returns the variant of a grouped action button. */
  actionVariant(action) {
    if (DileCrudSingle.actionVariants.includes(action.variant)) {
      return action.variant;
    }
    return action.destructive ? 'danger' : 'primary';
  }

  /** @private Template of the action groups. */
  get actionGroupsTemplate() {
    const groups = this.actionGroups;
    if (groups.length === 0) return '';
    return html`
      <div class="action-groups">
        ${groups.map(group => html`
          <section class="action-group">
            ${group.title ? html`<h3 class="action-group-title">${group.title}</h3>` : ''}
            ${group.actions.map(action => html`
              <dile-button
                class="group-action variant-${this.actionVariant(action)}"
                name="${action.name}"
                icon="${action.icon || ''}"
                @click=${() => this.triggerAction(action.name)}
              >${action.label}</dile-button>
            `)}
          </section>
        `)}
      </div>
    `;
  }

  /** @private The `dile-crud-detail` element. */
  get detailElement() {
    return this.shadowRoot.getElementById('eldetail');
  }

  /** @private The `dile-crud-single-actions` element. */
  get singleActionsElement() {
    return this.shadowRoot.querySelector('dile-crud-single-actions');
  }

  /** Reloads the record detail. */
  refresh() {
    this.detailElement.refresh();
  }

  /**
   * Alias of `triggerAction()`, used by the direct action buttons.
   * @param {string} actionName - Name of the action.
   * @param {object} [initialData] - Values to set in the action form for this opening.
   */
  triggerDirectAction(actionName, initialData) {
    this.singleActionsElement.triggerAction(actionName, initialData);
  }

  /**
   * Opens the form of a single action.
   * @param {string} actionName - Name of the action.
   * @param {object} [initialData] - Values to set in the action form, only for this opening.
   */
  triggerAction(actionName, initialData) {
    this.singleActionsElement.triggerAction(actionName, initialData);
  }

  /** @private Stores the loaded record. */
  elementLoaded(e) {
    this.element = e.detail.element;
  }

  /** @private Refreshes the detail after a non destructive action and runs `config.onActionSingleSuccess`. */
  actionSuccess(e) {
    if(!this.config.destructiveActionNames.includes(e.detail.action)) {
      this.refresh();
    }
    if(this.config.onActionSingleSuccess) {
      const handler = this.config.onActionSingleSuccess.bind(this);
      handler(e.detail);
    }
  }

  /**
   * Starts the edition of the record: opens the update modal, or calls `config.updateOperation.handler(relatedId, this, element)`
   * when the update operation is a handler.
   */
  edit() {
    if (this.config.updateOperation?.type === 'modal') {
      this.updateElement.edit(this.relatedId);
      this.modalUpdate.open();
    } else if (this.config.updateOperation?.type == 'handler') {
      this.config.updateOperation.handler(this.relatedId, this, this.element);
    }  

    
  }

  
}