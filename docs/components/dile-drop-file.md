---
title: Drop File
package: '@dile/ui'
element: '&lt;dile-drop-file&gt;'
status: stable
summary: File upload component with drag-and-drop support, preview, and extension validation. Supports single or multiple file selection and clear functionality.
keywords: upload, drag and drop, file input
tags: forms
---

# dile-drop-file

This custom element provides a file upload field with drag-and-drop support, single or multiple file selection, preview, and extension validation. It integrates seamlessly with HTML forms for greater versatility, offering a rich user experience.

The component also offers a button to manually select a file and a clear option to remove the uploaded file. It's designed to simplify file handling in web applications while ensuring validation.

## Install

```bash
npm install @dile/ui @dile/iconlib
```

## Usage

Import the component.

```javascript
import "@dile/ui/components/drop-file/drop-file.js"
```

Use the component

```html
<dile-drop-file 
  name="fileinput"
  id="myFileInput" 
  label="Image to upload" 
  message="Select an image and press upload button"
></dile-drop-file>
```

### Properties

| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `name` | `String` | `""` | Name of the input element. |
| `label` | `String` | `""` | Label text displayed above the drop zone. |
| `required` | `Boolean` | `false` | The label shows the required indicator. See [Required fields](/components/dile-input/#required-fields). |
| `message` | `String` | `""` | Message displayed below the drop zone, typically used for help or error messages. It is also the accessible description of the select file button. |
| `errored` | `Boolean` | `false` | Indicates whether there is an error in the drop zone. |
| `dropLabel` | `String` | `"Drop your file here"`, translated | Label displayed inside the drop zone, instructing the user to drop a file. |
| `buttonLabel` | `String` | `"Select file"`, translated | Label of the button shown in the drop zone. |
| `selectedFileLabel` | `String` | `"Selected file"`, translated | Label shown when a file is selected. |
| `allowedExtensions` | `Array` | `[]` | Specifies the allowed file extensions for validation. Use `['*']` to allow any file extension. Example: `['pdf', 'doc', 'docx']`. Files with other extensions are discarded before any change event is dispatched; in single mode a rejected file also clears the previous one. |
| `extensionErrorMessage` | `String` | `"Only these file extensions are allowed:"`, translated | Error message displayed when the selected file does not match the allowed extensions. |
| `accept` | `String` | `""` | Specifies the types of files allowed, filtering the native file picker. Example: `"application/pdf,image/*"` or `"image/*"`. When empty (default), no filtering is applied. |
| `multiple` | `Boolean` | `false` | Enables multiple file selection. Files from successive drops or selections are accumulated (duplicates are ignored) and each one gets its own preview with a remove option. |
| `capture` | `String` | `""` | On mobile devices, enables direct capture from camera or microphone. Valid values: `"user"` (front camera) or `"environment"` (rear camera). Only has effect on mobile devices; on desktop it is ignored. |

### Methods

- **openFileDialog()**: Opens the file selection dialog.
- **clear()**: Clear the file (all the files in `multiple` mode).
- **removeFile(index)**: In `multiple` mode, removes the file at the given position.
- **getFiles()**: get the files object. In `multiple` mode returns an array with the selected files.

### Multiple files

Set the `multiple` attribute to allow the user to select several files:

```html
<dile-drop-file name="documents" multiple></dile-drop-file>
```

In this mode:

- The `value` property returns an array of `File` objects (an empty array when there are no files).
- When the component is inside a `<form>`, every file is added to the form data with the component `name`.
- Files with non-allowed extensions are discarded and the error message is shown, keeping the valid ones.

### Validation in forms

In a [DileForm](/mixins/dile-form-mixin/#validation), `required` makes the form invalid while no file is selected. The [DileFormValidation](/validation/rules-reference/#file-rules) mixin adds rules for the size, type and dimensions of the files:

```html
<dile-drop-file name="photo" label="Photo" accept=".jpg,.png" validations="image|maxFileSize:2MB|minImageWidth:800"></dile-drop-file>
```

### CSS Custom Properties

You can customize it using CSS Custom Properties.

Custom property | Description | Default
----------------|-------------|---------
--dile-drop-zone-min-height | Minimum height of the drop zone | auto
--dile-input-label-margin-bottom | Margin-bottom for the label | 4px
--dile-input-label-font-size | Font size for the label | 1em
--dile-input-label-color | Color of the label | --dile-on-background-color or #59e
--dile-input-label-font-weight | Font weight of the label | normal
--dile-input-section-width | Width of the input section | 100%
--dile-drop-zone-border-color | Drop section border color | #ccc
--dile-drop-zone-color | Text color of the drop zone | #ccc
--dile-drop-zone-font-size | Font size of the drop zone | 16px
--dile-drop-zone-padding | Padding of the drop zone | 1rem
--dile-drop-zone-hover-border-color | Border color of the drop zone while a file is dragged over it | --dile-on-background-color or #333
--dile-drop-zone-hover-color | Text color of the drop zone while a file is dragged over it | --dile-on-background-color or #333
--dile-required-indicator | Content of the required indicator shown after the label | "*"
--dile-required-indicator-color | Color of the required indicator | inherit
--dile-required-indicator-font-weight | Font weight of the required indicator | inherit
--dile-required-indicator-margin | Space between the label and the required indicator | 0.2em
--dile-input-message-font-size | Font size of the message | 0.875rem
--dile-input-message-padding-top | Space above the message | 4px
--dile-input-message-color | Color of the message | #888
--dile-input-message-error-color | Color of the message when `errored` | #c00
--dile-file-preview-margin-top | Space above each file preview | 7px
--dile-file-preview-background-color | Background of the file preview | #eee
--dile-file-preview-color | Text color of the file preview | #303030
--dile-file-preview-padding | Padding of the file preview | 0.5rem 1rem
--dile-file-preview-border-radius | Border radius of the file preview | 1rem
--dile-file-preview-font-size | Font size of the file preview | 0.8rem
--dile-file-preview-clear-icon-color | Color of the remove icon of the file preview | #39f
--dile-file-preview-file-icon-color | Color of the file type icon of the file preview | #303030

### Custom Events

- **dile-file-preview-clear**: Fired when the user clicks the remove icon of a file preview. The detail object contains `fileName` (the name of the removed file). Up to version 3 it was `dile-file-clear`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.
- **dile-drop-file-changed**: Dispatched when the file input value changes. The detail object contains `file` (the selected file, or the first one in `multiple` mode, `null` if empty) and `files` (array with all the selected files). It is not dispatched for files rejected by `allowedExtensions`.
- **element-changed**: This event is dispatched when value on the input changes. In the event detail will send the element name and value properties. Like `dile-drop-file-changed`, it is not dispatched for rejected files.

## dile-file-preview

`dile-drop-file` shows each selected file with a `<dile-file-preview>`: an icon for the file type, a label with the name and a remove button, named "Remove report.pdf" for screen readers (translated to the language of the component). You can also use it alone.

```javascript
import "@dile/ui/components/drop-file/file-preview.js"
```

```html
<dile-file-preview fileName="report.pdf" selectedFileLabel="Selected file"></dile-file-preview>
```

It renders nothing while `fileName` is empty. The icon depends on the extension: images (`png`, `jpg`, `jpeg`, `gif`), `pdf`, videos (`mp4`, `avi`, `mkv`, `mov`), compressed files (`zip`, `gz`, `rar`) and a generic file icon for the rest.

### Properties

- **fileName**: String. Name of the file. Its extension chooses the icon.
- **selectedFileLabel**: String. Text shown before the name, followed by a colon. Defaults to `"Selected file"`, translated to the language of the component.
- **fileExtension**: String. Extension of `fileName` in lower case, calculated when `fileName` changes.
- **fileIcon**: Icon of the file type (a `"family.name"` string of [dile-iconlib](/icons/dile-iconlib/) or a Lit template), calculated when `fileName` changes.

### Custom Events

- **dile-file-preview-clear**: Fired when the user clicks the remove button. The detail object contains `fileName`. Bubbles and is composed. Up to version 3 it was `dile-file-clear`: the old name is still dispatched during 4.x (deprecated) and will be removed in the next major version.

### CSS Custom Properties

The `--dile-file-preview-*` custom properties listed above in the `dile-drop-file` table style it (margin, background, text color, padding, border radius, font size and the colors of the two icons).

```html:preview
<script type="module">
  import '@dile/ui/components/drop-file/file-preview.js';
</script>
<dile-file-preview fileName="report.pdf" selectedFileLabel="Selected file"></dile-file-preview>
<dile-file-preview fileName="photo.jpg" selectedFileLabel="Selected file"></dile-file-preview>
```

## Example

### Simple File Drop Zone

```html:preview
<script type="module">
import "@dile/ui/components/drop-file/drop-file.js"
</script>
<dile-drop-file label="Upload your file" dropLabel="Drop your file here"></dile-drop-file>
```

### Document Upload with Type Filtering

This example demonstrates a document upload field that filters for PDF and image files on the file picker:

```html:preview
<script type="module">
import "@dile/ui/components/drop-file/drop-file.js"
</script>
<dile-drop-file 
  label="Upload Document or Photo" 
  dropLabel="Drop PDF or image here"
  buttonLabel="Select Document or Photo"
  accept="application/pdf,image/*"
  extensionErrorMessage="Only PDF and image files (jpg, jpeg, png, webp) are allowed"
></dile-drop-file>
<script>
const dropFile = document.querySelector('dile-drop-file');
dropFile.allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];
</script>
```

### Camera Capture on Mobile

This example shows how to take a photo directly from the device camera on mobile devices:

```html:preview
<script type="module">
import "@dile/ui/components/drop-file/drop-file.js"
</script>
<dile-drop-file 
  label="Take a Photo" 
  dropLabel="Drop image here or tap to take photo"
  buttonLabel="Take Photo"
  accept="image/*"
  capture="environment"
></dile-drop-file>
<script>
const dropFile = document.querySelector('dile-drop-file');
dropFile.allowedExtensions = ['jpg', 'jpeg', 'png', 'webp'];
</script>
```

### Multiple File Selection

```html:preview
<dile-drop-file 
  id="multipledropfile"
  label="Upload your files" 
  dropLabel="Drop your files here"
  buttonLabel="Select files"
  multiple
></dile-drop-file>
<p>Selected files: <span id="multipleselectedfiles">none</span></p>
<script>
document.getElementById('multipledropfile').addEventListener('dile-drop-file-changed', (e) => {
  const names = e.detail.files.map(file => file.name);
  document.getElementById('multipleselectedfiles').textContent = names.length ? names.join(', ') : 'none';
});
</script>
```
