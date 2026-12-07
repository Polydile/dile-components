import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { userSlice, storeUser, removeUser } from '../redux/user-slice.js';
import { DileAuthGuard } from './DileAuthGuard.js';

describe('DileAuthGuard', () => {
  let store;
  let navigations;
  const onNavigate = (e) => navigations.push(e.detail);

  beforeEach(() => {
    store = configureStore({ reducer: { user: userSlice.reducer } });
    navigations = [];
    document.addEventListener('dile-lib-navigate', onNavigate);
  });

  afterEach(() => {
    document.removeEventListener('dile-lib-navigate', onNavigate);
    document.body.innerHTML = '';
  });

  let count = 0;
  async function renderGuard() {
    const tag = `test-auth-guard-${++count}`;
    customElements.define(tag, DileAuthGuard(store));
    document.body.innerHTML = `<${tag} guestRedirectUrl="/login"><p>Private</p></${tag}>`;
    const el = document.body.querySelector(tag);
    await el.updateComplete;
    return el;
  }

  it('shows a spinner while the user state is not initialized', async () => {
    const el = await renderGuard();
    expect(el.shadowRoot.querySelector('dile-spinner-block')).toBeTruthy();
    expect(navigations).toEqual([]);
  });

  it('renders the content for a logged-in user', async () => {
    store.dispatch(storeUser({ name: 'Ana' }));
    const el = await renderGuard();
    expect(el.loaded).toBe(true);
    expect(el.shadowRoot.querySelector('slot')).toBeTruthy();
    expect(navigations).toEqual([]);
  });

  it('redirects a guest only once, whatever the store changes', async () => {
    store.dispatch(userSlice.actions.setInitialized());
    await renderGuard();
    store.dispatch(removeUser());
    store.dispatch(removeUser());
    expect(navigations).toEqual([{ url: '/login', title: '' }]);
  });

  it('hides the content and redirects when the user logs out', async () => {
    store.dispatch(storeUser({ name: 'Ana' }));
    const el = await renderGuard();
    store.dispatch(removeUser());
    await el.updateComplete;
    expect(el.loaded).toBe(false);
    expect(el.shadowRoot.querySelector('slot')).toBeNull();
    expect(navigations).toEqual([{ url: '/login', title: '' }]);
  });
});
