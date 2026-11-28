/**
 * File rules of @dile/validation, for fields whose value is a `File` or a list of files
 * (`dile-drop-file`, `<input type="file">`...). With several files, every file must pass.
 *
 * Values that are not files (for example the name or URL of a file already saved, in an
 * update form) are ignored by every rule except `file`.
 */

const SIZE_UNITS = { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 };

/**
 * Bytes of a size: a number of bytes, or a string with a unit (`'500KB'`, `'2 MB'`, `'1.5GB'`).
 * Units are multiples of 1024. NaN when the size is not valid.
 */
export function parseFileSize(size) {
  if (typeof size === 'number') {
    return size;
  }
  const match = /^\s*(\d+(?:\.\d+)?)\s*(b|kb|mb|gb)?\s*$/i.exec(String(size));
  if (!match) {
    return NaN;
  }
  return Math.round(Number(match[1]) * SIZE_UNITS[(match[2] || 'b').toLowerCase()]);
}

/** Readable size, like `2 MB` or `500 KB` */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) {
    return String(bytes);
  }
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  return `${Number.isInteger(value) ? value : value.toFixed(1)} ${units[unit]}`;
}

function isFile(value) {
  return typeof File !== 'undefined' && value instanceof File;
}

function isFileList(value) {
  return typeof FileList !== 'undefined' && value instanceof FileList;
}

/** Files of a value: a File, an array of files or a FileList. Other values give no files */
function filesOf(value) {
  if (isFile(value)) {
    return [value];
  }
  if (Array.isArray(value) || isFileList(value)) {
    return [...value].filter(isFile);
  }
  return [];
}

/** True when every file of the value passes the check. Values without files pass */
async function everyFile(value, check) {
  for (const file of filesOf(value)) {
    if (!(await check(file))) {
      return false;
    }
  }
  return true;
}

/**
 * True when a file matches one of the accepted types, with the syntax of the HTML accept
 * attribute: extensions (`.pdf`), MIME types (`application/pdf`) and wildcards (`image/*`).
 */
function matchesType(file, types) {
  const name = file.name.toLowerCase();
  const mime = (file.type || '').toLowerCase();
  return types.some(type => {
    const accepted = String(type).trim().toLowerCase();
    if (!accepted) {
      return false;
    }
    if (accepted.startsWith('.')) {
      return name.endsWith(accepted);
    }
    if (accepted.endsWith('/*')) {
      return mime.startsWith(accepted.slice(0, -1));
    }
    return mime === accepted;
  });
}

// Dimensions of each image are read once
const dimensionsCache = new WeakMap();

/** Width and height of an image file, or null when it is not a readable image */
export function readImageDimensions(file) {
  if (!dimensionsCache.has(file)) {
    dimensionsCache.set(file, loadImageDimensions(file));
  }
  return dimensionsCache.get(file);
}

async function loadImageDimensions(file) {
  if (!file.type.startsWith('image/') || file.size === 0) {
    return null;
  }
  try {
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file);
      const dimensions = { width: bitmap.width, height: bitmap.height };
      bitmap.close?.();
      return dimensions;
    }
    if (typeof Image === 'function' && typeof URL?.createObjectURL === 'function') {
      return await loadWithImageElement(file);
    }
  } catch (error) {
    return null;
  }
  return null;
}

function loadWithImageElement(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    image.src = url;
  });
}

function dimensionRule(dimension, compare) {
  return {
    params: [compare === 'min' ? 'min' : 'max'],
    validate: (value, [limit]) => everyFile(value, async (file) => {
      const dimensions = await readImageDimensions(file);
      if (!dimensions) {
        return false;
      }
      return compare === 'min'
        ? dimensions[dimension] >= Number(limit)
        : dimensions[dimension] <= Number(limit);
    }),
  };
}

export const fileRules = {
  file: {
    validate: (value) => {
      const items = isFile(value) ? [value] : (Array.isArray(value) || isFileList(value)) ? [...value] : [value];
      return items.every(isFile);
    },
  },

  fileType: {
    validate: (value, types) => everyFile(value, (file) => matchesType(file, types)),
  },

  maxFileSize: {
    params: ['max'],
    displayParams: ([max]) => [formatFileSize(parseFileSize(max))],
    validate: (value, [max]) => everyFile(value, (file) => file.size <= parseFileSize(max)),
  },

  minFileSize: {
    params: ['min'],
    displayParams: ([min]) => [formatFileSize(parseFileSize(min))],
    validate: (value, [min]) => everyFile(value, (file) => file.size >= parseFileSize(min)),
  },

  image: {
    validate: (value) => everyFile(value, async (file) => Boolean(await readImageDimensions(file))),
  },

  minImageWidth: dimensionRule('width', 'min'),
  maxImageWidth: dimensionRule('width', 'max'),
  minImageHeight: dimensionRule('height', 'min'),
  maxImageHeight: dimensionRule('height', 'max'),
};
