import './prism.js'
import './theme-builder/theme-builder.js';
import './components/dile-docs-search.js';
import '@dile/iconlib/dile-iconlib.js';
import '@dile/iconlib/material-icons/navigate-next.js';
import '@dile/iconlib/material-icons/label-important.js';
import '@dile/iconlib/lucide-icons/copy.js';
import '@dile/iconlib/lucide-icons/arrow-big-right.js';
import '@dile/iconlib/lucide-icons/globe.js';
import '@dile/iconlib/lucide-icons/palette.js';
import '@dile/iconlib/lucide-icons/wand-sparkles.js';
import '@dile/iconlib/lucide-icons/swatch-book.js';
import '@dile/iconlib/lucide-icons/eye.js';
import '@dile/iconlib/lucide-icons/rocket.js';
import '@dile/iconlib/lucide-icons/download.js';
import '@dile/iconlib/lucide-icons/import.js';
import '@dile/iconlib/lucide-icons/code-xml.js';
import '@dile/iconlib/lucide-icons/server.js';
import '@dile/iconlib/lucide-icons/hammer.js';
import '@dile/iconlib/lucide-icons/package.js';
import '@dile/iconlib/lucide-icons/blocks.js';
import '@dile/iconlib/lucide-icons/scroll.js';
import '@dile/iconlib/lucide-icons/info.js';
import '@dile/iconlib/lucide-icons/sliders-horizontal.js';
import '@dile/iconlib/lucide-icons/refresh-cw.js';
import '@dile/iconlib/lucide-icons/list-checks.js';
import '@dile/iconlib/lucide-icons/layout-dashboard.js';
import '@dile/iconlib/lucide-icons/puzzle.js';
import '@dile/iconlib/lucide-icons/database.js';
import '@dile/iconlib/lucide-icons/bell.js';
import '@dile/iconlib/lucide-icons/route.js';
import '@dile/iconlib/lucide-icons/layout-panel-top.js';
import '@dile/iconlib/lucide-icons/chevron-right.js';
import '@dile/iconlib/lucide-icons/feather.js';
import '@dile/iconlib/lucide-icons/check-check.js';
import '@dile/iconlib/lucide-icons/layers.js';
import '@dile/iconlib/lucide-icons/book-open.js';
import '@dile/iconlib/lucide-icons/bot.js';
import '@dile/iconlib/lucide-icons/terminal.js';
import '@dile/iconlib/lucide-icons/hash.js';
import '@dile/iconlib/lucide-icons/badge-dollar-sign.js';
import '@dile/iconlib/lucide-icons/calculator.js';
import '@dile/iconlib/lucide-icons/badge-percent.js';
import '@dile/iconlib/lucide-icons/message-circle.js';
import '@dile/iconlib/lucide-icons/book-type.js';
import '@dile/iconlib/lucide-icons/search.js';
import '@dile/iconlib/lucide-icons/phone.js';
import '@dile/iconlib/lucide-icons/shield-check.js';
import '@dile/iconlib/lucide-icons/zap.js';
import '@dile/iconlib/lucide-icons/languages.js';
import '@dile/iconlib/lucide-icons/plug.js';
import '@dile/iconlib/lucide-icons/wrench.js';
import '@dile/iconlib/lucide-icons/file-check.js';
import '@dile/iconlib/lucide-icons/server.js';
import '@dile/iconlib/lucide-icons/message-square-warning.js';
import '@dile/iconlib/lucide-icons/text-cursor-input.js';
import '@dile/iconlib/lucide-icons/circle-check.js';
import '@dile/ui/components/card/card.js';
import '@dile/ui/components/avatar/avatar.js';
import '@dile/ui/components/menu-hamburger/menu-hamburger.js';
import '@dile/ui/components/nav/nav.js';
import '@dile/ui/components/selector/selector.js';
import '@dile/ui/components/selector/selector-item.js';
import '@dile/ui/components/slide-show/slide-show.js';
import '@dile/ui/components/icon/icon.js';
import '@dile/iconlib/tabler-icons/brand-github.js';
import '@dile/iconlib/tabler-icons/brand-twitter.js';
import '@dile/ui/components/button/button.js';
import '@dile/ui/components/checkbox/checkbox.js';
import '@dile/ui/components/breadcrumbs/breadcrumbs.js';
import '@dile/ui/components/tooltip/chip-tooltip.js';
import '@dile/utils/components/datepicker/datepicker.js';
import '@dile/ui/components/info-box/info-box.js';
import '@dile/ui/components/inline-feedback/inline-feedback.js';
import '@dile/ui/components/input/input-integer.js';
import '@dile/ui/components/input/input-money.js';
import '@dile/ui/components/input/input-number-mask.js';
import '@dile/ui/components/input/input-percentage.js';
import '@dile/ui/components/input/input-search.js';
import '@dile/ui/components/input/input.js';
import '@dile/ui/components/menu-overlay/menu-overlay.js';
import '@dile/ui/components/modal/modal.js';
import '@dile/ui/components/pages/pages.js';
import '@dile/ui/components/tabs/tabs.js';
import '@dile/ui/components/password/password.js';
import '@dile/ui/components/progress-bar/progress-bar.js';
import '@dile/ui/components/progress-ring/progress-ring.js';
import '@dile/ui/components/slide-menu/slide-menu.js';
import '@dile/ui/components/light-mode-switch/light-mode-switch.js';
import '@dile/ui/components/switch/switch.js';
import '@dile/ui/components/select/select.js';
import '@dile/ui/components/copy-text/copy-text.js';
import '@dile/ui/components/copy-markdown-url/copy-markdown-url.js';
import '@dile/ui/components/color-picker/color-picker.js';
import '@dile/iconlib/dile-fontawesome-badge.js';
import '@dile/iconlib/fontawesome-icons/github.js';
import '@dile/iconlib/lucide-icons/book-open.js';
import '@dile/iconlib/phosphor-icons/package.js';
import '@dile/iconlib/lucide-icons/form.js';
import '@dile/iconlib/tabler-icons/icons.js';
import '@dile/iconlib/material-icons/feedback.js';
import '@dile/iconlib/phosphor-icons/app-window.js';
import '@dile/iconlib/remixicon-icons/menu-fill.js';
import '@dile/iconlib/phosphor-icons/spinner.js';
import '@dile/iconlib/phosphor-icons/layout.js';
import '@dile/iconlib/fontawesome-icons/regular-camera.js';

document.querySelectorAll('.code-preview__button').forEach(button => {
  button.addEventListener('click', () => {
    let control = button.getAttribute('aria-controls');
    document.querySelector('#' + control).style.display = 'block'
  })
});

document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('[dile-cloak]').forEach(el => {
    el.removeAttribute('dile-cloak');
  });
})

// The components change the height of the page while they load, after the browser has started to scroll
// to the section of the URL: scroll again once they are ready. Going back or reloading keeps its position.
window.addEventListener('load', () => {
  const [navigation] = performance.getEntriesByType('navigation');
  if (location.hash && navigation?.type === 'navigate') {
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' });
  }
});
