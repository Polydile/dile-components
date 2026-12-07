/**
 * Default `mapImage` of the image library: the API items already have the shape the library uses.
 * @param {object} item - An image item of the API.
 * @returns {{ id: (number|string), thumbnail: string, url: string, alt: string }}
 */
export const defaultMapImage = (item) => ({
  id: item.id,
  thumbnail: item.thumbnail ?? item.url,
  url: item.url,
  alt: item.alt ?? '',
});

/**
 * Applies a `mapImage` function to an API item, keeping the original item in `item`.
 * @param {object} item - An image item of the API.
 * @param {Function} [mapImage] - The `mapImage` function of the component.
 * @returns {{ id: (number|string), thumbnail: string, url: string, alt: string, item: object }}
 */
export function toLibraryImage(item, mapImage = defaultMapImage) {
  const image = mapImage(item);
  return { ...image, alt: image.alt ?? '', item };
}
