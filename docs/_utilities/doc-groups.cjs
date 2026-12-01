// Tag groups of each documentation section, in display order.
// Shared by eleventy.config.cjs (catalog pages and side nav) and
// llm/generate-llms_txt.js (llms.txt), so both always group pages the same way.

const componentTagsList = [
  { key: "forms", label: "Forms", icon: "lucide.form" },
  { key: "feedback", label: "Feedback", icon: "material.feedback" },
  { key: "icons", label: "Icons", icon: "tabler.icons" },
  { key: "media", label: "Media", icon: "fontawesome.regular-camera" },
  { key: "utils", label: "Utils", icon: "phosphor.app-window" },
  { key: "menu", label: "Menu", icon: "remixicon.menu-fill" },
  { key: "spinner", label: "Spinner", icon: "phosphor.spinner" },
  { key: "layout", label: "Layout", icon: "phosphor.layout" },
];

const mixinTagsList = ["formData", "effects", "scroll"];

const crudTagsList = ["introduction", "configuration", "ajax", "operations", "main", "Crud extras"];

const iconsTagsList = ["lucide", "fontawesome", "material", "phosphor", "tabler", "remixicon", "universal icons"];

const libTagList = ["state management", "routing", "app components"];

const validationTagList = ["getting started", "rules", "behavior", "integrations", "customization"];

module.exports = {
  componentTagsList,
  mixinTagsList,
  crudTagsList,
  iconsTagsList,
  libTagList,
  validationTagList,
};
