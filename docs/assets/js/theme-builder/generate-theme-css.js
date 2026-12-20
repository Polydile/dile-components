import { cssExportGroups, getVariableMeta } from './theme-variables.js';
import { darkComponentGroups } from './theme-component-variables.js';

function renderGroup(title, entries) {
  const lines = entries.map(([name, value]) => `  ${name}: ${value};`);
  return `  /* ${title} */\n${lines.join('\n')}`;
}

export function generateThemeCss(values, selector = ':root', mode = 'light') {
  const groupBlocks = cssExportGroups.map(group => renderGroup(
    group.title,
    group.variables.map(name => [name, values[name] || getVariableMeta(name).default])
  ));
  if (mode === 'dark') {
    groupBlocks.push(...darkComponentGroups.map(group => renderGroup(group.title, Object.entries(group.variables))));
  }

  return `${selector} {\n${groupBlocks.join('\n\n')}\n}\n`;
}
