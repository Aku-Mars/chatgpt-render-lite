import { createCustomSelect, initCustomSelects } from './custom-select.js';
import { createMetrics, getTurnCount } from '../services/turn-manager.js';
import { getRemovedCount } from '../engines/remove-engine.js';
import { getHiddenCount } from '../engines/hide-engine.js';
import { getState } from '../services/state-manager.js';
import { updateBadge } from './badge.js';
import { updateInlineButton } from './inline-button.js';

// === Internal HTML Sub-Renderers ===

function renderHeader(){
  return `
    <div class="crl-header">
      <div class="crl-header-icon">⚡</div>
      <div class="crl-header-text">
        <span class="crl-header-title">Chatgpt Render Lite</span>
        <span class="crl-header-version">v4.0 — Performance Engine</span>
      </div>
    </div>
  `;
}

function renderDashboard(metrics){
  return `
    <div class="crl-dashboard">
      <div class="crl-stat-card">
        <div class="crl-stat-value crl-accent-green">${metrics.visible}</div>
        <div class="crl-stat-label">Rendered</div>
      </div>
      <div class="crl-stat-card">
        <div class="crl-stat-value crl-accent-amber">${metrics.hidden}</div>
        <div class="crl-stat-label">Hidden</div>
      </div>
      <div class="crl-stat-card">
        <div class="crl-stat-value crl-accent-violet">${metrics.savedPercent}%</div>
        <div class="crl-stat-label">Saved</div>
      </div>
    </div>
  `;
}

function renderModes(){
  return `
    <div class="crl-section-label">Mode</div>
    ${createCustomSelect('crl-mode-select', [
      { value: 'none',    icon: '⏸', label: 'None (Restore)', desc: 'Show all messages' },
      { value: 'focus',   icon: '🎯', label: 'Focus',          desc: '1 pair — max speed' },
      { value: 'coding',  icon: '💻', label: 'Coding',         desc: '4 pairs — code context' },
      { value: 'reading', icon: '📖', label: 'Reading',        desc: '10 pairs — full review' },
      { value: 'ultra',   icon: '🔥', label: 'Ultra',          desc: '1 turn — extreme' }
    ])}
  `;
}

function renderEngines(){
  return `
    <div class="crl-section-label">Engine</div>
    ${createCustomSelect('crl-engine-select', [
      { value: 'remove', icon: '⚙️', label: 'Remove (Aggressive)', desc: 'Best RAM savings' },
      { value: 'hide',   icon: '🛡️', label: 'Hide (Safe)',         desc: 'CSS-only, data intact' }
    ])}
  `;
}

function createSwitch(id, label, checked){
  return `
    <label class="crl-switch">
      <input type="checkbox" id="${id}" ${checked ? 'checked' : ''} />
      <span class="slider"></span>
      <span class="label-text">${label}</span>
    </label>
  `;
}

function renderSwitches(){
  const state = getState() || {};
  return `
    <div class="crl-section-label">Controls</div>
    ${createSwitch('switch-power', 'Enable Extension', state.enabled !== false)}
    ${createSwitch('switch-toast', 'Toast Notifications', state.toast !== false)}
    ${createSwitch('crl-hide-toc-switch', 'Hide TOC Navigator', state.hideTOC !== false)}
    ${createSwitch('switch-autohide', 'Auto Hide Panel', state.autoHide !== false)}
    ${createSwitch('switch-theme', 'Dark Theme', state.theme !== 'light')}
  `;
}

function renderActions(){
  return `
    <div class="crl-section-label">Actions</div>
    <button id="crl-btn-show-older">↑ Show Older</button>
    <button id="crl-btn-restore-all">↺ Restore All</button>
    <button id="crl-btn-features">ℹ Features & Shortcuts</button>
  `;
}

// === Public UI Builders ===

export function createPanel(){
  const panel = document.createElement('div');
  panel.id = 'crl-panel';
  panel.innerHTML = `
    ${renderHeader()}
    <div id="crl-dashboard-section"></div>
    <div class="crl-body">
      <div class="crl-col-left">
        <div id="crl-mode-section"></div>
        <div id="crl-engine-section"></div>
      </div>
      <div class="crl-col-right">
        <div id="crl-switches"></div>
      </div>
    </div>
    <div id="crl-actions"></div>
  `;
  document.body.appendChild(panel);
  return panel;
}

export function refreshDashboard() {
  const dashboardSec = document.getElementById('crl-dashboard-section');
  if(dashboardSec) {
    const total = getTurnCount();
    const state = getState() || {};
    const hidden = state.enabled === false ? 0 : (state.engine === 'remove' ? getRemovedCount() : getHiddenCount());
    const metrics = createMetrics(total, hidden);
    dashboardSec.innerHTML = renderDashboard(metrics);
    
    updateBadge(total - hidden);
    updateInlineButton();
  }
}

export function buildSettingsPanel(){
  refreshDashboard();

  const modeSec = document.getElementById('crl-mode-section');
  if(modeSec) modeSec.innerHTML = renderModes();

  const engineSec = document.getElementById('crl-engine-section');
  if(engineSec) engineSec.innerHTML = renderEngines();

  const switchesSec = document.getElementById('crl-switches');
  if(switchesSec) switchesSec.innerHTML = renderSwitches();

  const actionsSec = document.getElementById('crl-actions');
  if(actionsSec) actionsSec.innerHTML = renderActions();

  // Initialize custom dropdown interactions
  initCustomSelects();
}
