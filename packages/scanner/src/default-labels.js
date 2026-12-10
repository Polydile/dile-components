/**
 * English texts of the scanner, the defaults of every language. Pass a partial
 * object in the `labels` property to change any of them; the missing ones keep
 * the texts of the language of the scanner (see `SCANNER_TEXTS`).
 */
export const DEFAULT_LABELS = {
  title: "Scan document",
  captureHint:
    "Take a photo of the document or choose an image. You will be able to adjust the edges before saving it.",
  takePhoto: "Take photo",
  chooseImage: "Choose image",
  addPhoto: "Add photo",
  addImage: "Add image",
  retakePhoto: "Repeat photo",
  replaceImage: "Choose another image",
  adjustHint: "Drag the corners to the edges of the document.",
  notDetected:
    "The edges of the document were not detected. Drag the corners to the edges of the document.",
  reset: "Reset",
  useFullImage: "Use full image",
  accept: "Accept",
  cancel: "Cancel",
  confirm: "Save document",
  page: "Page",
  pageOf: "of",
  pageScanned: "page scanned",
  pagesScanned: "pages scanned",
  documentSize: "Document size",
  rotate: "Rotate",
  adjust: "Crop",
  moveBefore: "Move before",
  moveAfter: "Move after",
  remove: "Delete",
  processing: "Processing…",
  readError:
    "The image could not be read. Try with another image (JPG, PNG or WebP).",
  processError: "The image could not be processed. Try again.",
  sizeLimitReached:
    "The document has reached the maximum size. Remove a page to add another one.",
  tooBig:
    "The document exceeds the maximum size even with reduced quality. Remove some pages.",
  sizeOf: "of",
  filenamePrefix: "scan",
  discardTitle: "Discard the document?",
  discardText: "Everything you have scanned will be lost.",
  discard: "Discard",
  keepScanning: "Keep scanning",
  topLeftCorner: "Top-left corner",
  topRightCorner: "Top-right corner",
  bottomRightCorner: "Bottom-right corner",
  bottomLeftCorner: "Bottom-left corner",
};

/**
 * Default texts of the scanner by language code (`en`, `es`). The scanner shows
 * the table of its language (see the `language` property); languages without a
 * table, and keys missing in a table, fall back to English. Add a language, or
 * change a default text for the whole app, by adding or editing an entry:
 *
 * ```js
 * import { SCANNER_TEXTS } from '@dile/scanner';
 * SCANNER_TEXTS.fr = { title: 'Numériser un document', cancel: 'Annuler' };
 * ```
 */
export const SCANNER_TEXTS = {
  en: DEFAULT_LABELS,
  es: {
    title: "Escanear documento",
    captureHint:
      "Haz una foto del documento o elige una imagen. Podrás ajustar los bordes antes de guardarlo.",
    takePhoto: "Hacer foto",
    chooseImage: "Elegir imagen",
    addPhoto: "Añadir foto",
    addImage: "Añadir imagen",
    retakePhoto: "Repetir foto",
    replaceImage: "Elegir otra imagen",
    adjustHint: "Arrastra las esquinas hasta los bordes del documento.",
    notDetected:
      "No se han detectado los bordes del documento. Arrastra las esquinas hasta los bordes del documento.",
    reset: "Restablecer",
    useFullImage: "Usar la imagen completa",
    accept: "Aceptar",
    cancel: "Cancelar",
    confirm: "Guardar documento",
    page: "Página",
    pageOf: "de",
    pageScanned: "página escaneada",
    pagesScanned: "páginas escaneadas",
    documentSize: "Tamaño del documento",
    rotate: "Rotar",
    adjust: "Recortar",
    moveBefore: "Mover antes",
    moveAfter: "Mover después",
    remove: "Eliminar",
    processing: "Procesando…",
    readError:
      "No se ha podido leer la imagen. Prueba con otra imagen (JPG, PNG o WebP).",
    processError: "No se ha podido procesar la imagen. Inténtalo de nuevo.",
    sizeLimitReached:
      "El documento ha alcanzado el tamaño máximo. Elimina una página para añadir otra.",
    tooBig:
      "El documento supera el tamaño máximo incluso con menos calidad. Elimina algunas páginas.",
    sizeOf: "de",
    filenamePrefix: "escaneo",
    discardTitle: "¿Descartar el documento?",
    discardText: "Se perderá todo lo que has escaneado.",
    discard: "Descartar",
    keepScanning: "Seguir escaneando",
    topLeftCorner: "Esquina superior izquierda",
    topRightCorner: "Esquina superior derecha",
    bottomRightCorner: "Esquina inferior derecha",
    bottomLeftCorner: "Esquina inferior izquierda",
  },
};
