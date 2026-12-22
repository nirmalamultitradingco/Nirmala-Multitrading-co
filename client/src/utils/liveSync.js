/**
 * Lightweight Admin <-> Website Live Sync Bus
 * Uses BroadcastChannel (cross-tab) + CustomEvent (same-tab) + localStorage fallback
 * so any Admin panel save immediately refreshes the matching website section.
 */

const CHANNEL_NAME = 'nmc_live_sync';
const STORAGE_KEY = 'nmc_live_sync_ping';

let channel = null;
try {
  if (typeof window !== 'undefined' && typeof BroadcastChannel === 'function') {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
} catch (_) {
  channel = null;
}

export function broadcastSync(topic = 'site-content') {
  if (typeof window === 'undefined') return;
  const payload = { topic, ts: Date.now() };

  // 1. Same-tab notification
  try {
    window.dispatchEvent(new CustomEvent('nmc:live-sync', { detail: payload }));
    if (topic === 'site-content') {
      window.dispatchEvent(new Event('site-content-updated'));
    }
  } catch (_) {}

  // 2. Cross-tab BroadcastChannel
  try {
    if (channel) channel.postMessage(payload);
  } catch (_) {}

  // 3. Cross-tab localStorage fallback (for older browsers)
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (_) {}
}

export function onLiveSync(topics, callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') {
    return () => {};
  }
  const topicList = Array.isArray(topics) ? topics : [topics];
  const matches = (topic) =>
    !topic || topicList.includes('*') || topicList.includes(topic);

  const handleCustom = (e) => {
    const topic = e?.detail?.topic;
    if (matches(topic)) callback(topic);
  };

  const handleLegacy = () => {
    if (matches('site-content')) callback('site-content');
  };

  const handleMessage = (e) => {
    const topic = e?.data?.topic;
    if (matches(topic)) callback(topic);
  };

  const handleStorage = (e) => {
    if (e.key !== STORAGE_KEY || !e.newValue) return;
    try {
      const parsed = JSON.parse(e.newValue);
      if (matches(parsed?.topic)) callback(parsed?.topic);
    } catch (_) {}
  };

  window.addEventListener('nmc:live-sync', handleCustom);
  window.addEventListener('site-content-updated', handleLegacy);
  window.addEventListener('storage', handleStorage);
  if (channel) {
    channel.addEventListener('message', handleMessage);
  }

  return () => {
    window.removeEventListener('nmc:live-sync', handleCustom);
    window.removeEventListener('site-content-updated', handleLegacy);
    window.removeEventListener('storage', handleStorage);
    if (channel) {
      channel.removeEventListener('message', handleMessage);
    }
  };
}
