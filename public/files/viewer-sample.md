# dile-text-viewer sample

This is a Markdown file shown **as is** by `dile-text-viewer`: the viewer does not render
Markdown or HTML, it shows the text of the file, so it is useful for logs, CSV, JSON,
configuration files and source code.

## Features

- Zoom of the font size with the toolbar buttons or the + and - keys.
- Full screen with the toolbar button or the F key.
- Download of the file.
- Long lines wrap, like this one: Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.

## Some JSON

{
  "name": "@dile/viewer",
  "viewers": ["dile-pdf-viewer", "dile-image-viewer", "dile-text-viewer", "dile-viewer"]
}

## A table

| Viewer            | Files                  |
|-------------------|------------------------|
| dile-pdf-viewer   | PDF                    |
| dile-image-viewer | PNG, JPG, SVG, WebP... |
| dile-text-viewer  | TXT, MD, CSV, JSON...  |
