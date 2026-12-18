import { setDefaultCrudConfig } from '@dile/crud/lib/defaultCrudConfig.js';
import { panelPreset } from '@dile/crud/presets/panel.js';

// Set once for the whole application: clientConfig.js does not know about it.
setDefaultCrudConfig(panelPreset, {
  customization: {
    showItemActionLabels: false,
  },
});
