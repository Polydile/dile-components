# Node unit tests (`*.test.js`) are published in the npm tarballs

## Context

The packages have two kinds of tests (see AGENTS.md, "Component tests"):

- Component tests, `*.spec.js`, run by Vitest in a browser.
- Plain unit tests of framework-agnostic helpers, `*.test.js`, run with Node's `node:test` (e.g. `packages/crud/lib/image/*.test.js`, `packages/ui/lib/otp/*.test.js`, `packages/editor/src/draft-storage.test.js`, `slot-content.test.js`, `url-utils.test.js`).

The `.npmignore` of the packages has only the lines below (`scanner` also excludes `test/`). Today `ui`, `crud`, `utils` and `editor` have `*.test.js` files:

```
__screenshots__/
*.spec.js
```

So the `*.test.js` files are published. Check it with `npm pack --dry-run` in a package (for `@dile/editor` it lists the three `src/*.test.js` files).

## Problem

They add weight to the installs, import `node:test` and `node:assert`, which can confuse tools that scan the installed packages, and are not part of the public API.

## What to do

Add `*.test.js` to the `.npmignore` of every package that has one, check with `npm pack --dry-run` that no other needed file is excluded (no source file of the library should end in `.test.js`), and delete this file. Not breaking: it can go in any release.
