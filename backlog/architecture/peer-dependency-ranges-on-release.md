# Raise the peer dependency ranges when releasing @dile/ui 4

## Context

`@dile/ui` and `@dile/iconlib` are `peerDependencies` (only there: not in `dependencies` nor `devDependencies`) of the packages that use them:

| Package | peerDependencies |
|---|---|
| `@dile/ui` | `@dile/iconlib` |
| `@dile/crud`, `@dile/utils`, `@dile/scanner`, `@dile/viewer` | `@dile/ui`, `@dile/iconlib` |
| `@dile/editor`, `@dile/lib` | `@dile/ui` |

Reason: both packages register custom elements in the global registry. With `dependencies`, a version mismatch made npm install a second nested copy, and the copy that loaded first won silently. In the monorepo, npm workspaces satisfy the peers with the linked packages, so no `devDependencies` copy is needed.

How Lerna 10 treats them (`node_modules/lerna/dist/chunk-UFWJYOZK.js`):

- `Package.getLocalDependency()` returns a peer dependency only when its spec uses the `workspace:` protocol. A plain range (`^3.31.0`) is not a local dependency for Lerna: there is no edge in the graph.
- So a release of `@dile/ui` does **not** bump crud, editor, utils... any more (before, Lerna published a patch of every dependent just to raise its range). Keep them out of `devDependencies`: a `devDependencies` copy creates the edge again.
- Lerna never rewrites the peer ranges: they are edited by hand.

The ranges are `^3.31.0` until the major: the workspace has `@dile/ui` 3.31.0, and a range of `^4.0.0` would not be satisfied by it, so `npm install` would fail until `@dile/ui` is 4.0.0.

## What to do

When releasing `@dile/ui` 4.0.0:

1. Run `lerna version` without publishing. Lerna will not select the dependents by itself: choose **major** for `@dile/ui` and also for crud, utils, editor, lib and viewer, and a minor for scanner (0.x), with `--force-publish=<names>` or by picking them in the prompt.
2. Set `"@dile/ui": "^4.0.0"` in the `peerDependencies` of crud, utils, editor, lib, scanner and viewer. The `@dile/iconlib` ranges only change if iconlib gets a new major.
3. Run `npm install` to check that the workspace resolves, amend the release commit, and publish with `lerna publish from-package`.
4. Delete this backlog file.

Minors and patches of `@dile/ui` need nothing: `^4.0.0` covers them and the dependents are not republished. Raise a minimum only when a package needs a feature of a newer `@dile/ui`, and publish that package then.
