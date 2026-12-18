import { describe, it, expect, afterEach } from 'vitest';
import { html } from 'lit';
import { CrudConfigBuilder } from './CrudConfigBuilder.js';
import { setDefaultCrudConfig, getDefaultCrudConfig } from './defaultCrudConfig.js';
import { defaultConfig } from './defaultConfig.js';

describe('CrudConfigBuilder', () => {
  it('merges customConfig.grid.columns over the default null grid', () => {
    const columns = [{ field: 'id', header: 'ID' }];

    const config = new CrudConfigBuilder('https://example.test/api/items', {
      grid: { columns },
    }).getConfig();

    expect(config.grid.columns).toEqual(columns);
  });

  it('sets the endpoint from the constructor argument', () => {
    const config = new CrudConfigBuilder('https://example.test/api/items', {}).getConfig();

    expect(config.endpoint).toBe('https://example.test/api/items');
  });

  it('getConfig(endpoint) returns a copy with an overridden endpoint without mutating the original config', () => {
    const builder = new CrudConfigBuilder('https://example.test/api/items', {
      grid: { columns: [{ field: 'id' }] },
    });

    const relatedConfig = builder.getConfig('https://example.test/api/items/1/related');

    expect(relatedConfig.endpoint).toBe('https://example.test/api/items/1/related');
    expect(builder.getConfig().endpoint).toBe('https://example.test/api/items');
    expect(relatedConfig.grid.columns).toEqual([{ field: 'id' }]);
  });
});

describe('setDefaultCrudConfig', () => {
  afterEach(() => setDefaultCrudConfig());

  const endpoint = 'https://example.test/api/items';

  it('is applied between the defaults of the library and the config of the resource', () => {
    setDefaultCrudConfig({ pageSize: { initial: 10 }, customization: { paginationLayout: 'footer', disableSort: false } });

    const { customization, pageSize } = new CrudConfigBuilder(endpoint, { customization: { disableSort: true } }).getConfig();

    expect(pageSize).toEqual({ available: [10, 25, 50], initial: 10 });
    expect(customization).toEqual({ ...defaultConfig.customization, paginationLayout: 'footer', disableSort: true });
  });

  it('also applies to the builders created before, and their config is the same object in every call', () => {
    const builder = new CrudConfigBuilder(endpoint, {});
    setDefaultCrudConfig({ pageSize: { initial: 10 } });

    expect(builder.getConfig().pageSize.initial).toBe(10);
    expect(builder.getConfig()).toBe(builder.getConfig());
    expect(builder.getConfig('/other').pageSize.initial).toBe(10);
  });

  it('merges several configs in order, and each call replaces the previous one', () => {
    setDefaultCrudConfig({ maxBatchActionItems: 5 });
    setDefaultCrudConfig({ pageSize: { initial: 10 }, labels: { insertAction: 'New' } }, { pageSize: { initial: 50 } });

    const config = new CrudConfigBuilder(endpoint).getConfig();
    expect(config.pageSize.initial).toBe(50);
    expect(config.labels.insertAction).toBe('New');
    expect(config.maxBatchActionItems).toBe(100);
  });

  it('goes back to the defaults of the library without arguments, which are never modified', () => {
    const before = { ...defaultConfig.customization };
    setDefaultCrudConfig({ customization: { disableSort: false } });
    expect(defaultConfig.customization).toEqual(before);

    setDefaultCrudConfig();
    expect(getDefaultCrudConfig()).toBe(defaultConfig);
  });

  it('merges the icons one by one, keeping the Lit templates', () => {
    const insert = html`<svg></svg>`;
    setDefaultCrudConfig({ icons: { insert, sort: 'lucide.sort' } });

    const { icons } = new CrudConfigBuilder(endpoint, { icons: { sort: 'material.sort', empty: 'lucide.users' } }).getConfig();

    expect(icons).toEqual({ insert, sort: 'material.sort', empty: 'lucide.users' });
    expect(icons.insert).toBe(insert);
  });

  it('CrudConfigBuilder merges several configs in order', () => {
    const config = new CrudConfigBuilder(endpoint, { pageSize: { initial: 10 }, icons: { insert: 'a.b' } }, { pageSize: { initial: 50 } }).getConfig();

    expect(config.pageSize.initial).toBe(50);
    expect(config.icons.insert).toBe('a.b');
    expect(config.endpoint).toBe(endpoint);
  });
});
