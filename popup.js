'use strict';

(() => {
  const els = {
    statusPill: document.getElementById('statusPill'),
    toggleBtn: document.getElementById('toggleBtn'),
    toggleLabel: document.getElementById('toggleLabel'),
    shortcutBadge: document.getElementById('shortcutBadge'),
    feedbackBox: document.getElementById('feedbackBox'),
    segButtons: Array.from(document.querySelectorAll('.seg-btn')),
    ratioGroup: document.getElementById('ratioGroup'),
    ratioSlider: document.getElementById('ratioSlider'),
    ratioValue: document.getElementById('ratioValue'),
    expandWidthChk: document.getElementById('expandWidthChk'),
    excludeRefChk: document.getElementById('excludeRefChk'),
    sentenceHoverChk: document.getElementById('sentenceHoverChk')
  };

  let currentTabId = null;
  let isActive = false;
  let isSupported = true;
  let currentSettings = {
    layout: 'side',
    ratio: 50,
    expandWidth: true,
    excludeReferences: true,
    sentenceHover: true
  };

  function detectShortcutLabel() {
    const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    els.shortcutBadge.textContent = isMac ? '⌥⇧P' : 'Alt+Shift+P';
  }

  function showFeedback(message) {
    if (!message) {
      els.feedbackBox.textContent = '';
      els.feedbackBox.classList.add('hidden');
      return;
    }
    els.feedbackBox.textContent = message;
    els.feedbackBox.classList.remove('hidden');
  }

  function renderActiveState() {
    els.toggleBtn.disabled = !isSupported;
    els.toggleBtn.classList.toggle('is-active', isActive);
    els.toggleBtn.setAttribute('aria-pressed', String(isActive));

    if (!isSupported) {
      els.statusPill.textContent = '미지원';
      els.statusPill.className = 'status-pill status-off';
      els.toggleLabel.textContent = '이 페이지에서는 사용 불가';
      return;
    }

    if (isActive) {
      els.statusPill.textContent = '활성';
      els.statusPill.className = 'status-pill status-on';
      els.toggleLabel.textContent = '병렬 보기 끄기 (원복)';
    } else {
      els.statusPill.textContent = '대기';
      els.statusPill.className = 'status-pill status-off';
      els.toggleLabel.textContent = '병렬 보기 켜기';
    }
  }

  function renderSettings() {
    for (const btn of els.segButtons) {
      const selected = btn.dataset.layout === currentSettings.layout;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-checked', String(selected));
    }

    const left = currentSettings.ratio;
    const right = 100 - left;
    els.ratioSlider.value = String(left);
    els.ratioValue.textContent = `원문 ${left}% : 번역 ${right}%`;
    els.ratioGroup.classList.toggle('disabled', currentSettings.layout === 'stacked');

    els.expandWidthChk.checked = Boolean(currentSettings.expandWidth);
    els.excludeRefChk.checked = Boolean(currentSettings.excludeReferences);
    els.sentenceHoverChk.checked = Boolean(currentSettings.sentenceHover);
  }

  async function pushSettingsUpdate(partial) {
    currentSettings = { ...currentSettings, ...partial };
    renderSettings();

    const res = await chrome.runtime.sendMessage({
      type: 'POPUP_UPDATE_SETTINGS',
      tabId: currentTabId,
      settings: partial
    });
    if (res && res.ok && res.settings) {
      currentSettings = res.settings;
      renderSettings();
    }
  }

  async function handleToggleClick() {
    if (currentTabId === null || !isSupported) return;
    showFeedback('');
    els.toggleBtn.disabled = true;

    try {
      const res = await chrome.runtime.sendMessage({
        type: 'POPUP_TOGGLE',
        tabId: currentTabId
      });

      if (res && res.ok) {
        isActive = Boolean(res.active);
        showFeedback('');
      } else {
        isActive = Boolean(res && res.active);
        if (res && res.message) {
          showFeedback(res.message);
        }
      }
    } catch {
      showFeedback('확장 프로그램과 통신하지 못했습니다. 페이지를 새로고침 후 다시 시도해 주세요.');
    } finally {
      els.toggleBtn.disabled = !isSupported;
      renderActiveState();
    }
  }

  function bindEvents() {
    els.toggleBtn.addEventListener('click', handleToggleClick);

    for (const btn of els.segButtons) {
      btn.addEventListener('click', () => {
        const layout = btn.dataset.layout;
        if (layout && layout !== currentSettings.layout) {
          pushSettingsUpdate({ layout });
        }
      });
    }

    els.ratioSlider.addEventListener('input', () => {
      const left = Number(els.ratioSlider.value);
      pushSettingsUpdate({ ratio: left });
    });

    els.expandWidthChk.addEventListener('change', () => {
      pushSettingsUpdate({ expandWidth: els.expandWidthChk.checked });
    });

    els.excludeRefChk.addEventListener('change', () => {
      pushSettingsUpdate({ excludeReferences: els.excludeRefChk.checked });
    });

    els.sentenceHoverChk.addEventListener('change', () => {
      pushSettingsUpdate({ sentenceHover: els.sentenceHoverChk.checked });
    });
  }

  async function init() {
    detectShortcutLabel();
    bindEvents();

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || typeof tab.id !== 'number') {
      isSupported = false;
      renderActiveState();
      return;
    }

    currentTabId = tab.id;
    const res = await chrome.runtime.sendMessage({
      type: 'POPUP_GET_STATUS',
      tabId: currentTabId
    });

    if (res && res.ok) {
      isSupported = Boolean(res.supported);
      isActive = Boolean(res.active);
      if (res.settings) {
        currentSettings = res.settings;
      }
    } else {
      isSupported = false;
    }

    renderSettings();
    renderActiveState();
    if (!isSupported) {
      showFeedback('브라우저 설정 페이지나 웹 스토어에서는 병렬 보기를 실행할 수 없습니다.');
    }
  }

  init();
})();
