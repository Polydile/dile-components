# Changelog of @dile/iconlib

Notable changes of the package. Older versions are only recorded in the git history.

## 2.2.0 - 2026-12-07

### Added

- `dile-iconlib` and the family elements (`dile-lucide-icon`, `dile-material-icon`...) warn in the console when the module of an icon is not imported, once per icon, naming the module (`@dile/iconlib/lucide-icons/house.js`). The check waits for the end of the current task, so icons imported later in the same module graph don't warn.
- While the module of an icon is not imported, its space (`--dile-icon-size`) is kept, so the layout doesn't jump when it loads.

### Changed

- Setting the `icon` property of `dile-iconlib` and the family elements re-renders them, like the attribute. Before, only the attribute did.
- The warnings of `dile-iconlib` and `dile-icon-badge` are in English.
