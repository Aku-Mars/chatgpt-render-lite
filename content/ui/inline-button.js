import { getTurnCount } from '../services/turn-manager.js';
import { getRemovedCount } from '../engines/remove-engine.js';
import { getHiddenCount } from '../engines/hide-engine.js';
import { getState } from '../services/state-manager.js';
import { updateSetting } from '../services/state-manager.js';
import { showToast } from './toast.js';

export function updateInlineButton() {
  const state = getState() || {};
  if (state.enabled === false) {
    const btn = document.getElementById('crl-inline-btn');
    if (btn) btn.remove();
    return;
  }

  // Find chat container
  const turns = document.querySelectorAll('section[data-testid^="conversation-turn-"]');
  if (turns.length === 0) return;
  const container = turns[0].parentElement;

  let btn = document.getElementById('crl-inline-btn');
  if (!btn) {
    btn = document.createElement('button');
    btn.id = 'crl-inline-btn';
    btn.className = 'crl-inline-load-btn';
    container.insertBefore(btn, container.firstChild);

    btn.addEventListener('click', () => {
      // First, try loading locally hidden messages
      const currentOffset = getState().visibleOffset || 0;
      updateSetting('visibleOffset', currentOffset + 2);
      
      // Second, briefly unhide the server Sentinel to trigger ChatGPT's native API fetch
      const sentinel = document.querySelector('.crl-sentinel');
      if (sentinel) {
        sentinel.style.setProperty('display', 'block', 'important');
        showToast('Chatgpt Render Lite', 'Fetching older messages from server...');
        setTimeout(() => sentinel.style.setProperty('display', 'none', 'important'), 1500);
      } else {
        showToast('Chatgpt Render Lite', 'Showing Older Locally');
      }
    });
  }

  const hidden = state.engine === 'remove' ? getRemovedCount() : getHiddenCount();
  btn.innerText = `Load older messages (${hidden} hidden locally)`;
  
  // Always keep it at the top
  if (container.firstChild !== btn) {
    container.insertBefore(btn, container.firstChild);
  }
}
