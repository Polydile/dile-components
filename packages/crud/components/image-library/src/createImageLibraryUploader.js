import { DileAxios } from '../../../lib/DileAxios.js';
import { ResponseApiAdapter } from '../../../lib/ResponseApiAdapter.js';
import { toLibraryImage } from './mapImage.js';

const axiosProvider = new (DileAxios(class {}))();

/**
 * Creates an `imageUploader` function for `dile-editor` that uploads the images to the resource of an image
 * library (`POST {endpoint}`, the same request as `dile-crud-image-library`). The images pasted or dropped
 * in the editor are then stored in the library, and the dialog of the library shows them.
 *
 * The request uses the Axios instance of `@dile/crud` (`window.axiosInstance`, then `window.axios`).
 * When the upload fails, the promise rejects with an `Error` whose `message` is the validation error of
 * the file field, or the message of the response, and whose `status` is the HTTP status (`null` without response).
 *
 * @param {object} options
 * @param {string} options.endpoint - Base URL of the image resource.
 * @param {string} [options.uploadFieldName='image'] - Name of the file field of the request.
 * @param {object} [options.responseAdapter] - Adapter that reads the uploaded image (`getData()`) and the errors. A `ResponseApiAdapter` by default.
 * @param {Function} [options.mapImage] - Function that converts an item of the API into `{ id, thumbnail, url, alt }`.
 * @returns {(file: File) => Promise<{ src: string, alt: string, image: object }>} The `imageUploader` function.
 */
export function createImageLibraryUploader({
  endpoint,
  uploadFieldName = 'image',
  responseAdapter = new ResponseApiAdapter(),
  mapImage,
} = {}) {
  if (!endpoint) {
    throw new Error('createImageLibraryUploader() needs an endpoint');
  }
  return async (file) => {
    const formData = new FormData();
    formData.append(uploadFieldName, file);
    let response;
    try {
      response = await axiosProvider.axiosInstance.post(endpoint, formData);
    } catch (error) {
      throw uploadError(error, uploadFieldName, responseAdapter);
    }
    responseAdapter.setResponse(response.data);
    const image = toLibraryImage(responseAdapter.getData(), mapImage);
    return { src: image.url, alt: image.alt, image };
  };
}

function uploadError(error, uploadFieldName, responseAdapter) {
  const response = error.response;
  if (!response) {
    return Object.assign(new Error(error.message || 'Network error'), { status: null, cause: error });
  }
  responseAdapter.setResponse(response.data || {});
  const message = responseAdapter.getValidationErrors()?.[uploadFieldName]
    || responseAdapter.getMessage()
    || `HTTP ${response.status}`;
  return Object.assign(new Error(message), { status: response.status, cause: error });
}
