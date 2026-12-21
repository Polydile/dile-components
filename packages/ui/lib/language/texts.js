import { resolveLanguageCode } from './language.js';

/**
 * Default texts (labels, accessible names, messages) of the components of @dile/ui, by language.
 *
 * A component shows the text of its language (see `resolveLanguage()`) when the property of that
 * text is not set. Languages without a table, and keys missing in a table, fall back to English.
 * Add a language, or change a default text for the whole app, by adding or editing an entry:
 *
 * ```js
 * import { DILE_TEXTS } from '@dile/ui/lib/language/texts.js';
 * DILE_TEXTS.fr = { 'confirm.accept': 'Accepter', 'confirm.cancel': 'Annuler' };
 * ```
 *
 * `{name}` placeholders are replaced with the params passed to `dileText()`.
 */
export const DILE_TEXTS = {
  en: {
    'breadcrumbs.label': 'Breadcrumbs',
    'chip.remove': 'Remove',
    'combobox.added': '{name} added',
    'combobox.count': 'Selected options: {count}',
    'combobox.create': 'Create "{text}"',
    'combobox.deselectAll': 'Deselect all ({count})',
    'combobox.loading': 'Loading...',
    'combobox.max': 'You have reached the maximum ({max})',
    'combobox.minChars': 'Type at least {count} characters to search',
    'combobox.more': '{count} more',
    'combobox.removed': '{name} removed',
    'combobox.selectAll': 'Select all ({count})',
    'confirm.accept': 'Accept',
    'confirm.cancel': 'Cancel',
    'confirmText.confirmation': 'CONFIRM',
    'confirmText.inputLabel': 'Type {text} in the text field to confirm your action.',
    'confirmText.inputMessage': 'Your data will be deleted and cannot be recovered.',
    'confirmText.wrongText': 'You must type "{text}" in uppercase letters',
    'confirmText.emptyText': 'You have not typed anything in the text field',
    'copy.copied': 'Copied!',
    'dataGrid.empty': 'No data available',
    'dropFile.drop': 'Drop your file here',
    'dropFile.button': 'Select file',
    'dropFile.selectedFile': 'Selected file',
    'dropFile.remove': 'Remove {name}',
    'dropFile.extensionError': 'Only these file extensions are allowed:',
    'hamburger.label': 'Navigation menu',
    'infoBox.close': 'Close',
    'inputSearch.search': 'Search',
    'inputSearch.clear': 'Clear search',
    'inputTags.remove': 'Remove',
    'inputTags.add': 'Add tag',
    'inputTags.tags': 'Assigned tags',
    'lightModeSwitch.label': 'Dark mode',
    'message.close': 'Close',
    'modal.close': 'Close',
    'orderSwitch.asc': 'Ascending order',
    'orderSwitch.desc': 'Descending order',
    'password.show': 'Show password',
    'password.hide': 'Hide password',
    'rating.value': '{value} of {max}',
    'rating.empty': 'No rating',
    'ratingScale.left': 'Agree',
    'ratingScale.neutral': 'Neutral',
    'ratingScale.right': 'Disagree',
    'select.placeholder': 'Select an option...',
    'select.empty': 'No results found',
    'select.ajaxError': 'Error loading data',
    'select.clearSelection': 'Clear selection',
    'select.clearSearch': 'Clear search',
    'selector.trigger': 'Options',
    'slideShow.show': 'Open',
    'slideShow.hide': 'Close',
    'timePicker.icon': 'Choose time',
    'timePicker.now': 'Now',
    'timePicker.accept': 'Accept time',
    'timePicker.placeholder': 'Select a time',
    'timePicker.clear': 'Clear',
    'timer.start': 'Start',
    'timer.pause': 'Pause',
    'timer.reset': 'Reset',
    'toast.close': 'Close',
    'treeView.emptyBranch': 'Empty',
    'treeView.loading': 'Loading...',
  },
  es: {
    'breadcrumbs.label': 'Ruta de navegación',
    'chip.remove': 'Quitar',
    'combobox.added': '{name}: añadido',
    'combobox.count': 'Opciones seleccionadas: {count}',
    'combobox.create': 'Crear "{text}"',
    'combobox.deselectAll': 'Quitar la selección ({count})',
    'combobox.loading': 'Cargando...',
    'combobox.max': 'Has alcanzado el máximo ({max})',
    'combobox.minChars': 'Escribe al menos {count} caracteres para buscar',
    'combobox.more': '{count} más',
    'combobox.removed': '{name}: quitado',
    'combobox.selectAll': 'Seleccionar todo ({count})',
    'confirm.accept': 'Aceptar',
    'confirm.cancel': 'Cancelar',
    'confirmText.confirmation': 'CONFIRMAR',
    'confirmText.inputLabel': 'Escribe {text} en el campo de texto para confirmar la acción.',
    'confirmText.inputMessage': 'Tus datos se eliminarán y no se podrán recuperar.',
    'confirmText.wrongText': 'Debes escribir "{text}" en mayúsculas',
    'confirmText.emptyText': 'No has escrito nada en el campo de texto',
    'copy.copied': '¡Copiado!',
    'dataGrid.empty': 'No hay datos disponibles',
    'dropFile.drop': 'Suelta aquí tu archivo',
    'dropFile.button': 'Seleccionar archivo',
    'dropFile.selectedFile': 'Archivo seleccionado',
    'dropFile.remove': 'Quitar {name}',
    'dropFile.extensionError': 'Solo se permiten estas extensiones de archivo:',
    'hamburger.label': 'Menú de navegación',
    'infoBox.close': 'Cerrar',
    'inputSearch.search': 'Buscar',
    'inputSearch.clear': 'Borrar la búsqueda',
    'inputTags.remove': 'Quitar',
    'inputTags.add': 'Añadir etiqueta',
    'inputTags.tags': 'Etiquetas asignadas',
    'lightModeSwitch.label': 'Modo oscuro',
    'message.close': 'Cerrar',
    'modal.close': 'Cerrar',
    'orderSwitch.asc': 'Orden ascendente',
    'orderSwitch.desc': 'Orden descendente',
    'password.show': 'Mostrar la contraseña',
    'password.hide': 'Ocultar la contraseña',
    'rating.value': '{value} de {max}',
    'rating.empty': 'Sin valoración',
    'ratingScale.left': 'De acuerdo',
    'ratingScale.neutral': 'Neutral',
    'ratingScale.right': 'En desacuerdo',
    'select.placeholder': 'Selecciona una opción...',
    'select.empty': 'No se han encontrado resultados',
    'select.ajaxError': 'Error al cargar los datos',
    'select.clearSelection': 'Borrar la selección',
    'select.clearSearch': 'Borrar la búsqueda',
    'selector.trigger': 'Opciones',
    'slideShow.show': 'Abrir',
    'slideShow.hide': 'Cerrar',
    'timePicker.icon': 'Elegir la hora',
    'timePicker.now': 'Ahora',
    'timePicker.accept': 'Aceptar la hora',
    'timePicker.placeholder': 'Selecciona una hora',
    'timePicker.clear': 'Borrar',
    'timer.start': 'Iniciar',
    'timer.pause': 'Pausar',
    'timer.reset': 'Reiniciar',
    'toast.close': 'Cerrar',
    'treeView.emptyBranch': 'Vacío',
    'treeView.loading': 'Cargando...',
  },
};

/**
 * Default text `key` in the language of `element` (see `resolveLanguage()`), with its
 * `{name}` placeholders replaced by `params`. Falls back to English, then to the key.
 * @param {Element} element - The component: its language is resolved from it.
 * @param {string} key - Key of the text in `DILE_TEXTS`, e.g. `'confirm.cancel'`.
 * @param {Object} [params] - Values of the placeholders, e.g. `{ text: 'DELETE' }`.
 * @param {string} [explicitLanguage] - A language that wins over the resolved one (e.g. a `language` property).
 * @returns {string}
 */
export function dileText(element, key, params, explicitLanguage) {
  const code = resolveLanguageCode(element, explicitLanguage);
  let text = DILE_TEXTS[code]?.[key] ?? DILE_TEXTS.en[key] ?? key;
  if (params) {
    text = text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }
  return text;
}
