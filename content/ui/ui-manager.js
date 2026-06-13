import { createBadge, updateBadge } from './badge.js';
import { createPanel, buildSettingsPanel } from './settings-panel.js';
import { updateSetting, updateSettings, getState } from '../services/state-manager.js';
import { openFeaturesModal } from './features-modal.js';
import { restoreAllTurns } from '../engines/remove-engine.js';
import { restore as restoreHidden } from '../engines/hide-engine.js';
import { showOlder } from '../services/turn-manager.js';
import { showToast } from './toast.js';
import { syncCustomSelect } from './custom-select.js';

function applyDarkTheme(){
  document.body.classList.add('crl-dark');
}

function applyLightTheme(){
  document.body.classList.remove('crl-dark');
}

let badge;
let panel;

export function initUI(){
  if(badge) badge.remove();
  if(panel) panel.remove();

  badge = createBadge();
  panel = createPanel();
  
  buildSettingsPanel();

  bindEvents();
  applyStateToUI();

  return { badge, panel };
}

let isStaticBound = false;

function hidePanel() {
  if (panel.classList.contains('crl-hiding')) return;
  panel.classList.add('crl-hiding');
  setTimeout(() => {
    panel.style.display = 'none';
    panel.classList.remove('crl-hiding');
  }, 250);
}

function bindEvents() {
  if(!isStaticBound) {
    badge.addEventListener('click', () => {
      const isHidden = window.getComputedStyle(panel).display === 'none';
      if (isHidden) {
        panel.classList.remove('crl-hiding');
        panel.style.display = 'block';
      } else {
        hidePanel();
      }
    });

    let hideTimeout;

    panel.addEventListener('mouseleave', () => {
      const state = getState();
      if (state && state.autoHide) {
        hideTimeout = setTimeout(() => {
          hidePanel();
        }, 1000);
      }
    });

    panel.addEventListener('mouseenter', () => {
      clearTimeout(hideTimeout);
    });
    
    isStaticBound = true;
  }

  const modeSelect = document.getElementById('crl-mode-select');
  if(modeSelect) {
    modeSelect.value = getState().mode || 'focus';
    syncCustomSelect('crl-mode-select');
    modeSelect.addEventListener('change', (e) => {
      updateSettings({ mode: e.target.value, visibleOffset: 0 });
      showToast('Chatgpt Render Lite', `Mode changed to ${e.target.value.toUpperCase()}`);
    });
  }

  const engineSelect = document.getElementById('crl-engine-select');
  if(engineSelect) {
    engineSelect.value = getState().engine || 'remove';
    syncCustomSelect('crl-engine-select');
    engineSelect.addEventListener('change', (e) => {
      updateSetting('engine', e.target.value);
      showToast('Chatgpt Render Lite', `Engine changed to ${e.target.value.toUpperCase()}`);
    });
  }

  const btnFeatures = document.getElementById('crl-btn-features');
  if(btnFeatures) btnFeatures.addEventListener('click', openFeaturesModal);

  const btnRestore = document.getElementById('crl-btn-restore-all');
  if(btnRestore) btnRestore.addEventListener('click', () => { 
    updateSettings({ mode: 'none', visibleOffset: 0 });
    restoreAllTurns(); 
    restoreHidden();
    showToast('Chatgpt Render Lite', 'All Turns Restored');
  });

  const btnOlder = document.getElementById('crl-btn-show-older');
  if(btnOlder) btnOlder.addEventListener('click', () => { 
    const currentOffset = getState().visibleOffset || 0;
    updateSetting('visibleOffset', currentOffset + 2); 
    showToast('Chatgpt Render Lite', 'Showing 2 Older Pairs');
  });

  const switchPower = document.getElementById('switch-power');
  if(switchPower) {
    switchPower.addEventListener('change', (e) => {
      const isEnabled = e.target.checked;
      const state = getState();
      
      const updates = { enabled: isEnabled };
      // Force it to wake up in focus mode if it was stuck in 'none' mode
      if (isEnabled && state.mode === 'none') {
        updates.mode = 'focus';
      }

      updateSettings(updates);

      if(!isEnabled) {
        restoreAllTurns();
        restoreHidden();
      }
      showToast('Chatgpt Render Lite', isEnabled ? 'Extension Enabled' : 'Extension Disabled', !isEnabled);
    });
  }

  const switchToast = document.getElementById('switch-toast');
  if(switchToast) switchToast.addEventListener('change', (e) => updateSetting('toast', e.target.checked));

  const switchTOC = document.getElementById('crl-hide-toc-switch');
  if(switchTOC) switchTOC.addEventListener('change', (e) => updateSetting('hideTOC', e.target.checked));

  const switchAuto = document.getElementById('switch-autohide');
  if(switchAuto) switchAuto.addEventListener('change', (e) => updateSetting('autoHide', e.target.checked));

  const switchTheme = document.getElementById('switch-theme');
  if(switchTheme) switchTheme.addEventListener('change', (e) => updateSetting('theme', e.target.checked ? 'dark' : 'light'));
}

export function applyStateToUI() {
  const state = getState();
  
  if (state.theme === 'light') applyLightTheme();
  else applyDarkTheme(); // Default to dark if not set
}

export function getUI(){
  return { badge, panel };
}

export function rebuildUI() {
  buildSettingsPanel();
  bindEvents();
  applyStateToUI();
}

export { refreshDashboard as updateDashboardUI } from './settings-panel.js';
