import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBottomSheet } from '../src/ui/bottom-sheet.js';

beforeEach(() => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addEventListener: vi.fn() })));
});

describe('mobile map and detail sheet', () => {
  it('offers explicit map and floating up/down pill controls without requiring a swipe', () => {
    const content = document.createElement('div');
    const sheet = createBottomSheet(content);
    document.body.append(sheet.element);

    const handle = sheet.element.querySelector('.sheet-handle');
    const label = sheet.element.querySelector('.sheet-handle-label');
    const mapBtn = sheet.element.querySelector('.sheet-map-button');

    expect(sheet.element.dataset.state).toBe('peek');
    expect(label.textContent).toBe('Expand');
    expect(handle.dataset.direction).toBe('up');
    expect(mapBtn.hidden).toBe(false);

    mapBtn.click();
    expect(sheet.element.dataset.state).toBe('map');
    expect(label.textContent).toBe('Explore');
    expect(handle.dataset.direction).toBe('up');
    expect(mapBtn.hidden).toBe(true);
    expect(content.inert).toBe(true);
    expect(content.getAttribute('aria-hidden')).toBe('true');

    handle.click();
    expect(sheet.element.dataset.state).toBe('peek');
    expect(label.textContent).toBe('Expand');
    expect(mapBtn.hidden).toBe(false);
    expect(content.inert).toBe(false);

    handle.click();
    expect(sheet.element.dataset.state).toBe('full');
    expect(label.textContent).toBe('Collapse');
    expect(handle.dataset.direction).toBe('down');
    expect(mapBtn.hidden).toBe(false);

    mapBtn.click();
    expect(sheet.element.dataset.state).toBe('map');
  });

  it('supports header dragging while keeping map and close buttons clickable', () => {
    const onClose = vi.fn();
    const sheet = createBottomSheet(document.createElement('div'));
    sheet.onClose(onClose);
    sheet.setSelectionActive(true);
    document.body.append(sheet.element);

    const header = sheet.element.querySelector('.sheet-header');
    header.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientY: 200 }));
    header.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientY: 140 }));
    header.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientY: 140 }));
    expect(sheet.element.dataset.state).toBe('half');

    const mapBtn = sheet.element.querySelector('.sheet-map-button');
    mapBtn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientY: 200 }));
    mapBtn.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientY: 120 }));
    expect(sheet.element.dataset.state).toBe('half');
    mapBtn.click();
    expect(sheet.element.dataset.state).toBe('map');

    const closeBtn = sheet.element.querySelector('.sheet-close');
    closeBtn.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, clientY: 200 }));
    closeBtn.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, clientY: 120 }));
    closeBtn.click();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('keeps a direct close action for selected tree details', () => {
    const onClose = vi.fn();
    const sheet = createBottomSheet(document.createElement('div'));
    sheet.onClose(onClose);
    sheet.setSelectionActive(true);
    const close = sheet.element.querySelector('.sheet-close');
    expect(close.hidden).toBe(false);
    close.click();
    expect(onClose).toHaveBeenCalledOnce();
  });
});
