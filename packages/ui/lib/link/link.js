// With a modifier key the browser opens the link elsewhere (new tab, new window, download) and the
// current page doesn't change, so a component that selects on click has to keep its selection.
export function opensElsewhere(e) {
  return e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
}
