import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

const html = readFileSync('index.html', 'utf8');
const guard = html.match(/<script>\s*([\s\S]*?)<\/script>/)?.[1];
if (!guard) throw new Error('Missing boot guard');

function setup(online = true, unavailableStorage = false) {
  const local = new Map([['userSession', '{"uid":"TEST","password":"private"}'], ['loginToken', 'private-token']]);
  const session = new Map<string, string>();
  const storage = (map: Map<string, string>) => ({
    getItem: (key: string) => { if (unavailableStorage) throw Error('denied'); return map.get(key) ?? null; },
    setItem: (key: string, value: string) => { if (unavailableStorage) throw Error('denied'); map.set(key, value); },
    removeItem: (key: string) => { if (unavailableStorage) throw Error('denied'); map.delete(key); },
  });
  const listeners: Record<string, (event?: unknown) => void> = {};
  const timers: { callback: () => void; delay: number }[] = [];
  const elements: Record<string, { style: Record<string, string>; textContent: string }> = {};
  for (const id of ['boot-screen', 'boot-actions', 'boot-text']) elements[id] = { style: {}, textContent: '' };
  const reload = vi.fn();
  const deleteCache = vi.fn(async () => true);
  const unregister = vi.fn(async () => true);
  const fetch = vi.fn(async () => ({ ok: true }));
  const navigator = { onLine: online, userAgent: 'test', platform: 'test', serviceWorker: { getRegistrations: async () => [{ unregister }] } };
  const window: Record<string, any> = {
    innerWidth: 1000, innerHeight: 800, fetch,
    caches: { keys: async () => ['offline-shell'], delete: deleteCache },
    addEventListener: (type: string, callback: (event?: unknown) => void) => { listeners[type] = callback; },
  };
  runInNewContext(guard, { window, navigator, caches: window.caches, localStorage: storage(local), sessionStorage: storage(session), location: { origin: 'http://localhost', pathname: '/user-login', reload }, document: { getElementById: (id: string) => elements[id] }, setTimeout: (callback: () => void, delay: number) => { timers.push({ callback, delay }); }, Promise });
  return { local, session, listeners, timers, elements, window, reload, deleteCache, unregister, fetch, navigator };
}

describe('pre-React recovery safeguards', () => {
  it('offers recovery after exactly 8 seconds without deleting caches', () => {
    const h = setup();
    expect(h.timers[0].delay).toBe(8000);
    h.timers[0].callback();
    expect(h.elements['boot-actions'].style.display).toBe('flex');
    expect(h.deleteCache).not.toHaveBeenCalled();
    expect(h.reload).not.toHaveBeenCalled();
  });
  it('preserves the offline shell even for the manual repair button', () => {
    const h = setup(false);
    h.window.__dpRepair();
    h.listeners['vite:preloadError']({ preventDefault() {} });
    expect(h.deleteCache).not.toHaveBeenCalled();
    expect(h.unregister).not.toHaveBeenCalled();
    expect(h.reload).not.toHaveBeenCalled();
    expect(h.fetch).not.toHaveBeenCalled();
  });
  it('preserves login keys during online cache recovery', async () => {
    const h = setup();
    h.window.__dpRepair();
    await vi.waitFor(() => expect(h.reload).toHaveBeenCalledTimes(1));
    expect(h.deleteCache).toHaveBeenCalledWith('offline-shell');
    expect(h.unregister).toHaveBeenCalledTimes(1);
    expect(h.local.get('userSession')).toBe('{"uid":"TEST","password":"private"}');
    expect(h.local.get('loginToken')).toBe('private-token');
  });
  it('does not automatically reload when storage is unavailable', () => {
    const h = setup(true, true);
    h.listeners.error({ target: { tagName: 'SCRIPT', src: 'http://localhost/assets/app.js' } });
    expect(h.reload).not.toHaveBeenCalled();
    expect(h.deleteCache).not.toHaveBeenCalled();
  });
  it('shows recovery for startup runtime errors and promise failures', () => {
    for (const kind of ['error', 'unhandledrejection']) {
      const h = setup();
      h.listeners[kind]({ message: 'private-password', reason: 'private-token' });
      expect(h.elements['boot-actions'].style.display).toBe('flex');
      const payload = h.fetch.mock.calls[0] as unknown as [string, { body: string }];
      expect(payload[1].body).not.toContain('private-password');
      expect(payload[1].body).not.toContain('private-token');
    }
  });
  it('does not block an already running app for a background rejection', () => {
    const h = setup();
    h.window.__dpMarkReady();
    h.listeners.unhandledrejection({ reason: 'network' });
    h.timers[0].callback();
    expect(h.elements['boot-screen'].style.display).toBe('none');
    expect(h.reload).not.toHaveBeenCalled();
  });
  it('retains failed diagnostics and retries when connectivity returns', async () => {
    const h = setup(false);
    h.listeners.error({ message: 'startup failed' });
    expect(h.local.has('dp_boot_diagnostics')).toBe(true);
    h.navigator.onLine = true;
    h.listeners.online();
    await vi.waitFor(() => expect(h.local.has('dp_boot_diagnostics')).toBe(false));
    expect(h.fetch).toHaveBeenCalledTimes(1);
  });
  it('does not auto-recover a second time before successful startup', () => {
    const h = setup();
    h.session.set('dp_boot_recover', '1');
    h.listeners['vite:preloadError']({ preventDefault() {} });
    expect(h.deleteCache).not.toHaveBeenCalled();
    h.window.__dpMarkReady();
    expect(h.session.has('dp_boot_recover')).toBe(false);
  });
});