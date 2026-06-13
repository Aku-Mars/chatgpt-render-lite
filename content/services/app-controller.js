import { getState, setState, updateSetting, updateSettings, loadSettings } from './state-manager.js';
import { getEngine } from '../engines/engine-manager.js';
import { applyMode } from '../modes/mode-manager.js';
import { waitForDOM, waitForChatGPT, startApply, endApply } from './dom-utils.js';
import { restoreAllTurns } from '../engines/remove-engine.js';
import { restore as restoreHidden } from '../engines/hide-engine.js';
import { initUI, applyStateToUI, updateDashboardUI } from '../ui/ui-manager.js';
import { initShortcuts } from './shortcut-manager.js';
import { showToast } from '../ui/toast.js';

export async function boot(){
  await waitForDOM();
  // Safe fail-safe for conversation not found is intentionally skipped so UI still shows up globally
  // await waitForChatGPT();

  const settings = await loadSettings();
  if(settings){
    setState(settings);
  }
  
  initUI();
  
  const checkEnabled = (callback) => {
    if (getState().enabled === false) {
      showToast('Chatgpt Render Lite', 'Shortcuts disabled while extension is off', true);
      return;
    }
    callback();
  };

  initShortcuts({
    focus: () => checkEnabled(() => { updateSettings({mode: 'focus', visibleOffset: 0}); showToast('Chatgpt Render Lite', 'Shortcut: Focus Mode'); }),
    coding: () => checkEnabled(() => { updateSettings({mode: 'coding', visibleOffset: 0}); showToast('Chatgpt Render Lite', 'Shortcut: Coding Mode'); }),
    reading: () => checkEnabled(() => { updateSettings({mode: 'reading', visibleOffset: 0}); showToast('Chatgpt Render Lite', 'Shortcut: Reading Mode'); }),
    ultra: () => checkEnabled(() => { updateSettings({mode: 'ultra', visibleOffset: 0}); showToast('Chatgpt Render Lite', 'Shortcut: Ultra Mode'); }),
    restore: () => checkEnabled(() => { updateSettings({mode: 'none', visibleOffset: 0}); showToast('Chatgpt Render Lite', 'Shortcut: Restore All'); })
  });

  refreshApp();
}

import { clearTurnCache } from './turn-manager.js';

function manageTOC() {
  const state = getState();
  const shouldHide = state.hideTOC !== false && state.enabled !== false;
  
  const buttons = document.querySelectorAll('button[aria-label^="Prompt"]');
  buttons.forEach(b => {
    let parent = b.parentElement;
    while(parent && parent.tagName !== 'BODY') {
      if(parent.classList.contains('fixed') && parent.classList.contains('z-20')) {
        if (shouldHide) {
          parent.style.setProperty('display', 'none', 'important');
        } else {
          parent.style.removeProperty('display');
        }
        return;
      }
      parent = parent.parentElement;
    }
  });
}


function killSpacers() {
  const turns = document.querySelectorAll('section[data-testid^="conversation-turn-"]');
  if (turns.length > 0) {
    // 1. Traverse parents to kill artificial heights and top padding
    let el = turns[0].parentElement;
    let limit = 0;
    while(el && el.tagName !== 'MAIN' && el.tagName !== 'BODY' && limit < 8) {
      // Never touch the main app layout wrappers
      if (el.classList.contains('flex') && el.classList.contains('h-full') && el.classList.contains('w-full')) {
        break;
      }
      if (el.style.paddingTop) el.style.setProperty('padding-top', '0px', 'important');
      if (el.style.paddingBottom) el.style.setProperty('padding-bottom', '0px', 'important');
      if (el.style.marginTop) el.style.setProperty('margin-top', '0px', 'important');
      if (el.style.marginBottom) el.style.setProperty('margin-bottom', '0px', 'important');
      if (el.style.transform) el.style.setProperty('transform', 'none', 'important');
      if (el.style.minHeight) el.style.setProperty('min-height', '0px', 'important');
      if (el.style.height && el.style.height.match(/^\d+px$/)) {
        el.style.setProperty('height', 'auto', 'important');
      }
      el = el.parentElement;
      limit++;
    }
    
    // 2. Kill empty sibling spacer divs and the Sentinel to prevent infinite fetch loop!
    const parent = turns[0].parentElement;
    if (parent) {
      Array.from(parent.children).forEach(child => {
        if (child.tagName === 'DIV' && child.innerHTML.trim() === '' && (child.style.height || child.classList.length === 0)) {
          child.style.setProperty('display', 'none', 'important');
        }
      });
    }

    // 3. Brutal Sentinel Killer (IntersectionObserver trigger at the very top of the chat)
    const listContainer = turns[0].closest('div.flex.flex-col.gap-2.text-sm') || turns[0].closest('div[class*="flex-col gap-2"]');
    if (listContainer && listContainer.firstElementChild && listContainer.firstElementChild.tagName === 'DIV' && listContainer.firstElementChild.innerHTML === '') {
      listContainer.firstElementChild.style.setProperty('display', 'none', 'important');
      listContainer.firstElementChild.classList.add('crl-sentinel');
    }
  }
}

export function refreshApp(){
  startApply();
  try {
    manageTOC();
    killSpacers(); // Destroy React Virtuoso black space padding
    restoreAllTurns();
    restoreHidden();
    clearTurnCache(); // Invalidate stale cache
    
    applyStateToUI(); // Sync panel styles like theme dynamically

    const state = getState();

    if (state.enabled === false) {
      updateDashboardUI();
      return; // Do nothing else, leaving all turns restored and visible
    }

    const engine = getEngine(state.engine);
    
    // Attempt to wait for chat gpt container to be present if processing
    applyMode(state.mode, engine);
    updateDashboardUI();
  } finally {
    endApply();
  }
}
