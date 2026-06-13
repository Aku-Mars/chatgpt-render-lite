import { boot, refreshApp } from './services/app-controller.js';
import { startObserver } from './observer.js';
import { getState } from './services/state-manager.js';
import { showToast } from './ui/toast.js';
import { on } from './services/shortcut-manager.js';
import { rebuildUI } from './ui/ui-manager.js';

boot().then(() => {
  const state = getState();
  if(state && state.toast){
    if (state.enabled === false) {
      showToast('Chatgpt Render Lite', 'Extension is currently disabled', true);
    } else {
      const modeName = state.mode ? (state.mode.charAt(0).toUpperCase() + state.mode.slice(1)) : 'Default';
      showToast('Chatgpt Render Lite', `Running in ${modeName} Mode`);
    }
  }
});

startObserver(()=>{
  refreshApp();
});

on('settings-changed', () => {
  // Full re-bind to preserve events
  rebuildUI(); 
  refreshApp();
});
