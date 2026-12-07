---
title: Image library
tags: 'Crud extras'
element: dile-crud-image-library
package: '@dile/crud'
summary: Image library of a REST resource, with a dialog to pick images for dile-editor.
---

# dile-crud-image-library

`@dile/crud` includes an image library that works with any REST resource of images:

- **`dile-crud-image-library`**: a grid with the images of the resource. The user uploads an image by dropping it or choosing it in the drop zone, selects an image with a click, chooses it with a double click and deletes it with a confirmation inside its thumbnail.
- **`dile-crud-image-library-dialog`**: a modal dialog with the library, to pick an image and write its alternative text. It has the contract of the image dialog of [`dile-editor`](/components/dile-editor/), so it can replace the default image dialog of the editor.
- **`createImageLibraryUploader()`**: creates an `imageUploader` function for `dile-editor`, so the images pasted or dropped in the editor are uploaded to the same resource.

The backend is yours: the components only need an API that follows the [REST contract](#rest-contract) below.

## Installation

```bash
npm i @dile/crud @dile/ui @dile/iconlib
```

The components send the requests with Axios. See the [Axios configuration page](/crud/axios-configuration/).

## Usage

### Image library

```javascript
import '@dile/crud/components/image-library/crud-image-library.js';
```

```html
<dile-crud-image-library endpoint="/api/images"></dile-crud-image-library>
```

The library loads the images when it connects to the page, unless `disableLoadOnStart` is set (then call `refresh()`).

```javascript
const library = document.querySelector('dile-crud-image-library');
library.addEventListener('dile-image-library-chosen', (e) => {
  console.log('Chosen image', e.detail.image.url, e.detail.image.alt);
});
```

### Image library dialog

```javascript
import '@dile/crud/components/image-library/crud-image-library-dialog.js';
```

```html
<dile-crud-image-library-dialog id="dialog" endpoint="/api/images"></dile-crud-image-library-dialog>
```

```javascript
const dialog = document.getElementById('dialog');
dialog.open();
dialog.addEventListener('dile-editor-image-dialog-accept', (e) => {
  console.log(e.detail.src, e.detail.alt, e.detail.image);
});
```

`open()` clears the previous selection, opens the dialog and reloads the images. When the user selects an image, a footer shows its thumbnail and the alternative text field, filled with the current `alt` of the image. The **Insert** button saves the alternative text in the resource (`PUT {endpoint}/{id}`) and accepts the dialog. A double click on an image accepts it at once, with its current alternative text.

With `disableAltSave`, Insert accepts the dialog with the typed alternative text, without any request: use it when the API has no `PUT` route.

### Images in dile-editor

The dialog can be the image dialog of `dile-editor`: create a `ToolbarImage` item whose `dialogTemplate` renders the dialog with the id `imageDialog`, and hide the default image button with `disableToolbarItems="image"`. Use `createImageLibraryUploader()` as the `imageUploader` of the editor, so the images pasted or dropped in the editor are uploaded to the library too.

```javascript
import { LitElement, html } from 'lit';
import '@dile/editor/editor.js';
import { ToolbarImage } from '@dile/editor/src/prosemirror/toolbar-item.js';
import { linkCommand } from '@dile/editor/src/prosemirror/markdown-commands.js';
import { imageIcon } from '@dile/icons';
import '@dile/crud/components/image-library/crud-image-library-dialog.js';
import { createImageLibraryUploader } from '@dile/crud/components/image-library/index.js';

class MyEditor extends LitElement {
  constructor() {
    super();
    this.additionalCommands = {
      toolbarItems: [
        new ToolbarImage({
          command: linkCommand,
          commandName: 'imagelibrary',
          label: 'Insert image',
          icon: imageIcon,
          dialogTemplate: () => html`
            <dile-crud-image-library-dialog id="imageDialog" endpoint="/api/images"></dile-crud-image-library-dialog>
          `,
        }),
      ],
    };
    this.imageUploader = createImageLibraryUploader({ endpoint: '/api/images' });
  }

  render() {
    return html`
      <dile-editor
        disableToolbarItems="image"
        .additionalCommands=${this.additionalCommands}
        .imageUploader=${this.imageUploader}
      ></dile-editor>
    `;
  }
}
customElements.define('my-editor', MyEditor);
```

The editor inserts the `url` of the image (`src` of the event) with the alternative text. It does not insert unsafe URLs, such as `javascript:` or SVG `data:` URLs, so the API should return `http(s)` URLs.

## REST contract

The components work with a resource of images at `endpoint`. The examples use the default `ResponseApiAdapter`, which reads the payload from `data` and the feedback from `message`. If your API answers with other shapes, set a [response adapter](/crud/response-adapter/) and a [`mapImage`](#adapting-the-items-with-mapimage) function.

### Image item

By default, each image of the API has these properties:

| Property | Type | Description |
|---|---|---|
| `id` | Number or String | Id of the image, used in the URLs of `PUT` and `DELETE`. |
| `url` | String | URL of the image inserted in the editor. |
| `thumbnail` | String | Optional. URL of a small version for the grid. Defaults to `url`. |
| `alt` | String | Optional. Alternative text. Defaults to `''`. |

### List the images

`GET {endpoint}`

```json
{
  "data": [
    { "id": 2, "url": "https://cdn.example.com/2.jpg", "thumbnail": "https://cdn.example.com/2-small.jpg", "alt": "" },
    { "id": 1, "url": "https://cdn.example.com/1.jpg", "thumbnail": "https://cdn.example.com/1-small.jpg", "alt": "A diagram" }
  ]
}
```

The list is read with `responseAdapter.getElementList()` and shown in the same order. The library does not paginate: return the images of the current user, newest first.

### Upload an image

`POST {endpoint}`, `multipart/form-data` with the file in the `image` field (`uploadFieldName`).

Answer with the new image (status `200` or `201`):

```json
{
  "message": "Image uploaded",
  "data": { "id": 3, "url": "https://cdn.example.com/3.jpg", "thumbnail": "https://cdn.example.com/3-small.jpg", "alt": "" }
}
```

The image is read with `responseAdapter.getData()`. The library adds it first and selects it.

### Save the alternative text

`PUT {endpoint}/{id}`, JSON body with the `alt` field (`altFieldName`):

```json
{ "alt": "Class diagram" }
```

Answer with the updated image:

```json
{
  "message": "Image updated",
  "data": { "id": 3, "url": "https://cdn.example.com/3.jpg", "thumbnail": "https://cdn.example.com/3-small.jpg", "alt": "Class diagram" }
}
```

Only `dile-crud-image-library-dialog` sends this request, and not with `disableAltSave`. The alternative text is optional, so accept an empty value.

### Delete an image

`DELETE {endpoint}/{id}`

```json
{ "message": "Image deleted" }
```

### Errors

On errors, answer with an error status and a `message`. Validation errors use status `422` with an `errors` object, the format of Laravel:

```json
{
  "message": "The image field must be an image.",
  "errors": {
    "image": ["The image field must be an image."]
  }
}
```

The upload shows the first error of the file field, or the `message` when there is none. In the dialog, the error of the `alt` field is shown under the field.

### Example routes in Laravel

```php
Route::get('/api/images', [ImageController::class, 'index']);
Route::post('/api/images', [ImageController::class, 'store']);
Route::put('/api/images/{image}', [ImageController::class, 'update']);
Route::delete('/api/images/{image}', [ImageController::class, 'destroy']);
```

Scope every route to the images of the authenticated user, so nobody lists, edits or deletes the images of others.

## Adapting the items with mapImage

If the items of your API have other property names, set `mapImage`, a function that converts an item into `{ id, thumbnail, url, alt }`. Set the same function in the library, the dialog and `createImageLibraryUploader()`.

```javascript
const mapImage = (item) => ({
  id: item.id,
  thumbnail: item.small,
  url: item.big,
  alt: item.description,
});

dialog.mapImage = mapImage;
dialog.altFieldName = 'description';
```

The events hand the images as `{ id, thumbnail, url, alt, item }`, where `item` is the original item of the API.

## dile-crud-image-library

### Properties

- **endpoint**: String, base URL of the image resource. `GET` lists the images, `POST` uploads and `DELETE {endpoint}/{id}` deletes.
- **uploadFieldName**: String, name of the file field of the upload request. Default `"image"`.
- **allowedExtensions**: Array, extensions of the files that can be uploaded. Default `['jpg', 'jpeg', 'png', 'gif', 'webp']`.
- **disableUpload**: Boolean, hides the drop zone.
- **disableDelete**: Boolean, hides the delete buttons.
- **disableLoadOnStart**: Boolean, does not load the images when the component connects. Call `refresh()` when needed.
- **selectedId**: Id of the selected image.
- **responseAdapter**: Object, reads the list, the uploaded image and the error messages of the responses. See the [response adapter page](/crud/response-adapter/).
- **mapImage**: Function, converts an item of the API into `{ id, thumbnail, url, alt }`.
- **images**: Array, the images of the library, as returned by `mapImage` plus the original `item`.
- **language**: String, language of the texts: `'en'` or `'es'`. When not set, it is resolved from the page.

### Methods

- **refresh()**: loads the images again.
- **select(image)**: selects an image and dispatches `dile-image-library-selected`.
- **choose(image)**: selects an image and dispatches `dile-image-library-chosen`.
- **delete(image)**: deletes an image without confirmation.

### Custom events

All the events bubble and are composed.

- **dile-image-library-selected**: an image is selected, with a click or after an upload. `detail`: `{ image }` (`null` when the selected image is deleted).
- **dile-image-library-chosen**: the user double clicks an image. `detail`: `{ image }`.
- **dile-image-library-uploaded**: an image is uploaded. `detail`: `{ image }`.
- **dile-image-library-deleted**: an image is deleted. `detail`: `{ image }`.
- **dile-image-library-error**: a request fails. `detail`: `{ operation, message }`, where `operation` is `"load"`, `"upload"` or `"delete"`.

### CSS custom properties

| Custom property | Description | Default |
|---|---|---|
| --dile-image-library-thumbnail-size | Minimum width of the thumbnails | 110px |
| --dile-image-library-gap | Space between the thumbnails | 0.75rem |
| --dile-image-library-thumbnail-background-color | Background of the thumbnails while the images load | #f2f2f2 |
| --dile-image-library-thumbnail-border-radius | Border radius of the thumbnails | 6px |
| --dile-image-library-selected-color | Border of the selected thumbnail and focus outline | --dile-primary-color, then #4a90d9 |
| --dile-image-library-delete-background-color | Background of the delete button | rgba(30, 30, 30, 0.8) |
| --dile-image-library-delete-hover-background-color | Background of the delete button on hover and focus | #c0392b |
| --dile-image-library-error-color | Color of the error messages | #c0392b |
| --dile-image-library-empty-color | Color of the empty list message | #777 |

The drop zone is a [`dile-drop-file`](/components/dile-drop-file/), so its custom properties apply too.

## dile-crud-image-library-dialog

### Properties

- **endpoint**: String, base URL of the image resource.
- **heading**: String, title of the dialog. By default, a translated "Insert an image".
- **altFieldName**: String, name of the field with the alternative text in the `PUT` request. Default `"alt"`.
- **disableAltSave**: Boolean, Insert does not save the alternative text: it only accepts the dialog.
- **uploadFieldName**, **allowedExtensions**, **disableUpload**, **disableDelete**, **responseAdapter**, **mapImage**: passed to the library. See above.
- **selectedImage**: Object, the selected image.
- **language**: String, language of the texts: `'en'` or `'es'`. When not set, it is resolved from the page.

### Methods

- **open()**: clears the selection, opens the dialog and loads the images.
- **close()**: closes the dialog.

### Custom events

- **dile-editor-image-dialog-accept**: the user accepts an image. `detail`: `{ src, alt, image }`: the `url` of the image, its alternative text and the image (`{ id, thumbnail, url, alt, item }`). Bubbles and is composed.

### CSS custom properties

| Custom property | Description | Default |
|---|---|---|
| --dile-image-library-dialog-width | Width of the dialog | 92vw |
| --dile-image-library-dialog-max-width | Maximum width of the dialog | 760px |
| --dile-image-library-dialog-header-background-color | Background of the header | #eee |
| --dile-image-library-dialog-header-color | Text color of the header | #303030 |
| --dile-image-library-dialog-close-icon-color | Color of the close icon | --dile-primary-color, then #303030 |
| --dile-image-library-dialog-footer-background-color | Background of the footer with the selected image | #fff |

## createImageLibraryUploader(options)

Creates an `imageUploader` function for `dile-editor`, `(file) => Promise<{ src, alt, image }>`, that uploads the file with the same request as the library (`POST {endpoint}`).

```javascript
import { createImageLibraryUploader } from '@dile/crud/components/image-library/index.js';

editor.imageUploader = createImageLibraryUploader({
  endpoint: '/api/images',
  uploadFieldName: 'image',
  mapImage,
});
```

Options:

- **endpoint**: String, required. Base URL of the image resource.
- **uploadFieldName**: String, name of the file field. Default `"image"`.
- **responseAdapter**: Object, reads the uploaded image (`getData()`) and the errors. A `ResponseApiAdapter` by default.
- **mapImage**: Function, converts an item of the API into `{ id, thumbnail, url, alt }`.

When the upload fails, the promise rejects with an `Error` whose `message` is the validation error of the file field, or the `message` of the response, and whose `status` is the HTTP status (`null` without response). `dile-editor` then dispatches `dile-editor-image-upload-error` with `{ file, error }`.

## Demo

See the [demo page](https://github.com/Polydile/dile-components/blob/master/demos/crud/dile-crud-image-library.html) in the repository.
