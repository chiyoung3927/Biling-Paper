'use strict';

const DEFAULT_SETTINGS = Object.freeze({
  layout: 'side',          // 'side' | 'stacked'
  ratio: 50,               // 40 ~ 60 (original column width %)
  expandWidth: true,       // hide sidebars & widen main container
  excludeReferences: true, // exclude References / Bibliography section
  sentenceHover: true      // bidirectional sentence hover & click-pin
});

const SETTINGS_KEY = 'biSettings';
const ACTIVE_TABS_KEY = 'biActiveTabs';

function sanitizeSettings(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const layout = src.layout === 'stacked' ? 'stacked' : 'side';
  const ratioNum = Number(src.ratio);
  const ratio = Number.isFinite(ratioNum)
    ? Math.min(60, Math.max(40, Math.round(ratioNum)))
    : DEFAULT_SETTINGS.ratio;

  return {
    layout,
    ratio,
    expandWidth: typeof src.expandWidth === 'boolean' ? src.expandWidth : DEFAULT_SETTINGS.expandWidth,
    excludeReferences:
      typeof src.excludeReferences === 'boolean'
        ? src.excludeReferences
        : DEFAULT_SETTINGS.excludeReferences,
    sentenceHover:
      typeof src.sentenceHover === 'boolean' ? src.sentenceHover : DEFAULT_SETTINGS.sentenceHover
  };
}

async function getSettings() {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  return sanitizeSettings(stored[SETTINGS_KEY]);
}

async function saveSettings(partial) {
  const current = await getSettings();
  const next = sanitizeSettings({ ...current, ...partial });
  await chrome.storage.local.set({ [SETTINGS_KEY]: next });
  return next;
}

async function getActiveTabsMap() {
  try {
    const data = await chrome.storage.session.get(ACTIVE_TABS_KEY);
    return data[ACTIVE_TABS_KEY] && typeof data[ACTIVE_TABS_KEY] === 'object'
      ? data[ACTIVE_TABS_KEY]
      : {};
  } catch {
    return {};
  }
}

async function getTabActive(tabId) {
  const map = await getActiveTabsMap();
  return Boolean(map[String(tabId)]);
}

async function setTabActive(tabId, active) {
  const map = await getActiveTabsMap();
  if (active) {
    map[String(tabId)] = true;
  } else {
    delete map[String(tabId)];
  }
  try {
    await chrome.storage.session.set({ [ACTIVE_TABS_KEY]: map });
  } catch {
    // Ignore session storage quota/unavailable errors
  }
  await updateBadge(tabId, active);
}

async function updateBadge(tabId, active) {
  try {
    if (active) {
      await chrome.action.setBadgeText({ tabId, text: 'ON' });
      await chrome.action.setBadgeBackgroundColor({ tabId, color: '#1B2A4A' });
      if (chrome.action.setBadgeTextColor) {
        await chrome.action.setBadgeTextColor({ tabId, color: '#FFFFFF' });
      }
    } else {
      await chrome.action.setBadgeText({ tabId, text: '' });
    }
  } catch {
    // Tab may already be closed
  }
}

function isInjectableUrl(url) {
  if (!url || typeof url !== 'string') return false;
  if (
    url.startsWith('chrome://') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.startsWith('devtools://') ||
    url.startsWith('view-source:')
  ) {
    return false;
  }
  if (
    url.startsWith('https://chrome.google.com/webstore') ||
    url.startsWith('https://chromewebstore.google.com')
  ) {
    return false;
  }
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('file://');
}

async function sendTabMessageSafe(tabId, payload) {
  try {
    return await chrome.tabs.sendMessage(tabId, payload);
  } catch {
    return null;
  }
}

async function ensureContentScript(tabId) {
  const ping = await sendTabMessageSafe(tabId, { type: 'PING' });
  if (ping && ping.ok) {
    return true;
  }
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ['content.js']
  });
  return true;
}

async function insertStylesSafe(tabId) {
  await chrome.scripting.insertCSS({
    target: { tabId },
    files: ['styles.css']
  });
}

async function removeStylesSafe(tabId) {
  try {
    await chrome.scripting.removeCSS({
      target: { tabId },
      files: ['styles.css']
    });
  } catch {
    // Ignore if CSS was not inserted or tab navigated away
  }
}

async function toggleTab(tabId) {
  let tab;
  try {
    tab = await chrome.tabs.get(tabId);
  } catch {
    return { ok: false, active: false, reason: 'no_tab', message: '활성 탭을 찾을 수 없습니다.' };
  }

  if (!isInjectableUrl(tab.url)) {
    return {
      ok: false,
      active: false,
      reason: 'unsupported_page',
      message: '브라우저 내부 페이지나 웹 스토어에서는 실행할 수 없습니다.'
    };
  }

  try {
    await ensureContentScript(tabId);
  } catch (err) {
    return {
      ok: false,
      active: false,
      reason: 'injection_failed',
      message: '이 페이지에 스크립트를 주입할 수 없습니다. 로컬 파일이라면 확장 설정에서 파일 URL 액세스를 허용해 주세요.'
    };
  }

  const stateRes = await sendTabMessageSafe(tabId, { type: 'GET_STATE' });
  const currentlyActive = Boolean(stateRes && stateRes.active);

  if (currentlyActive) {
    const res = await sendTabMessageSafe(tabId, { type: 'DISABLE' });
    await removeStylesSafe(tabId);
    await setTabActive(tabId, false);
    return {
      ok: Boolean(res && res.ok),
      active: false,
      restoredCount: res ? res.restoredCount : 0
    };
  }

  const settings = await getSettings();
  await insertStylesSafe(tabId);
  const res = await sendTabMessageSafe(tabId, { type: 'ENABLE', settings });

  if (res && res.ok && res.active) {
    await setTabActive(tabId, true);
    return {
      ok: true,
      active: true,
      wrappedCount: res.wrappedCount || 0
    };
  }

  await removeStylesSafe(tabId);
  await setTabActive(tabId, false);
  return {
    ok: false,
    active: false,
    reason: (res && res.reason) || 'enable_failed',
    message: (res && res.message) || '병렬 모드를 활성화하지 못했습니다.'
  };
}

async function getPopupStatus(tabId) {
  const settings = await getSettings();
  let tab = null;
  try {
    tab = await chrome.tabs.get(tabId);
  } catch {
    return { supported: false, active: false, settings };
  }

  const supported = isInjectableUrl(tab.url);
  if (!supported) {
    await setTabActive(tabId, false);
    return { supported: false, active: false, settings };
  }

  let active = await getTabActive(tabId);
  if (active) {
    // Verify live state in case the page reloaded or navigated via bfcache
    const stateRes = await sendTabMessageSafe(tabId, { type: 'GET_STATE' });
    if (!stateRes || !stateRes.active) {
      active = false;
      await setTabActive(tabId, false);
    }
  }

  return { supported: true, active, settings };
}

chrome.runtime.onInstalled.addListener(async () => {
  const stored = await chrome.storage.local.get(SETTINGS_KEY);
  if (!stored[SETTINGS_KEY]) {
    await chrome.storage.local.set({ [SETTINGS_KEY]: DEFAULT_SETTINGS });
  }
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'toggle-parallel') return;
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || typeof tab.id !== 'number') return;
  await toggleTab(tab.id);
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const map = await getActiveTabsMap();
  if (map[String(tabId)]) {
    delete map[String(tabId)];
    try {
      await chrome.storage.session.set({ [ACTIVE_TABS_KEY]: map });
    } catch {
      // Ignore
    }
  }
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.status === 'loading') {
    await setTabActive(tabId, false);
  }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return false;

  (async () => {
    try {
      switch (message.type) {
        case 'POPUP_GET_STATUS': {
          const status = await getPopupStatus(message.tabId);
          sendResponse({ ok: true, ...status });
          break;
        }
        case 'POPUP_TOGGLE': {
          const result = await toggleTab(message.tabId);
          sendResponse(result);
          break;
        }
        case 'POPUP_UPDATE_SETTINGS': {
          const settings = await saveSettings(message.settings || {});
          if (typeof message.tabId === 'number') {
            const active = await getTabActive(message.tabId);
            if (active) {
              await sendTabMessageSafe(message.tabId, {
                type: 'UPDATE_SETTINGS',
                settings
              });
            }
          }
          sendResponse({ ok: true, settings });
          break;
        }
        default:
          sendResponse({ ok: false, reason: 'unknown_message' });
      }
    } catch (err) {
      sendResponse({
        ok: false,
        reason: 'internal_error',
        message: err instanceof Error ? err.message : String(err)
      });
    }
  })();

  return true;
});
