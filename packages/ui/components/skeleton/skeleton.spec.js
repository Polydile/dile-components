import { describe, it, expect, afterEach } from 'vitest';
import './skeleton.js';

describe('dile-skeleton', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  async function renderSkeleton(html) {
    document.body.innerHTML = html;
    const el = document.body.querySelector('dile-skeleton');
    await el.updateComplete;
    return el;
  }

  it('is hidden from assistive technologies', async () => {
    const el = await renderSkeleton('<dile-skeleton></dile-skeleton>');
    expect(el.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders one text line by default', async () => {
    const el = await renderSkeleton('<dile-skeleton></dile-skeleton>');
    const bones = el.shadowRoot.querySelectorAll('.bone.text');
    expect(bones.length).toBe(1);
    expect(bones[0].classList.contains('last')).toBe(false);
  });

  it('renders several lines and shortens the last one', async () => {
    const el = await renderSkeleton('<dile-skeleton lines="3"></dile-skeleton>');
    const bones = el.shadowRoot.querySelectorAll('.bone.text');
    expect(bones.length).toBe(3);
    expect(bones[2].classList.contains('last')).toBe(true);
    expect(bones[2].getBoundingClientRect().width).toBeLessThan(bones[0].getBoundingClientRect().width);
  });

  it('renders a circle that uses the width as height', async () => {
    const el = await renderSkeleton('<dile-skeleton shape="circle" width="56px"></dile-skeleton>');
    const bone = el.shadowRoot.querySelector('.bone.circle');
    const rect = bone.getBoundingClientRect();
    expect(rect.width).toBe(56);
    expect(rect.height).toBe(56);
    expect(getComputedStyle(bone).borderRadius).toBe('50%');
  });

  it('applies width and height to the rect shape', async () => {
    const el = await renderSkeleton('<dile-skeleton shape="rect" width="200px" height="80px"></dile-skeleton>');
    const rect = el.shadowRoot.querySelector('.bone.rect').getBoundingClientRect();
    expect(rect.width).toBe(200);
    expect(rect.height).toBe(80);
  });

  it('falls back to text for unknown shapes', async () => {
    const el = await renderSkeleton('<dile-skeleton shape="unknown"></dile-skeleton>');
    expect(el.shadowRoot.querySelector('.bone.text')).toBeTruthy();
  });

  it('removes the shine animation when static', async () => {
    const el = await renderSkeleton('<dile-skeleton static></dile-skeleton>');
    const bone = el.shadowRoot.querySelector('.bone');
    expect(getComputedStyle(bone, '::after').animationName).toBe('none');
  });

  it('animates the shine by default', async () => {
    const el = await renderSkeleton('<dile-skeleton></dile-skeleton>');
    const bone = el.shadowRoot.querySelector('.bone');
    expect(getComputedStyle(bone, '::after').animationName).toBe('dile-skeleton-shine');
  });
});
