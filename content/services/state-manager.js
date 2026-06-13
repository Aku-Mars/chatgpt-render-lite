import { emit } from './shortcut-manager.js';

let state = {
  enabled: true,
  mode: 'focus',
  engine: 'remove',
  visibleOffset: 0,
  visible: 20,
  toast: true,
  autoHide: true,
  hideTOC: true
};

const STORAGE_KEY = 'crl_v4';

// Storage operations
export async function saveSettings(data){
  await chrome.storage.local.set({
    [STORAGE_KEY]: data
  });
}

export async function loadSettings(){
  const result = await chrome.storage.local.get(STORAGE_KEY);
  return result[STORAGE_KEY] || null;
}

// State operations
export function getState(){
  return state;
}

export function setState(newState){
  state = {
    ...state,
    ...newState
  };
}

export function updateState(key, value){
  state[key] = value;
}

// Settings operations
export async function updateSetting(key, value){
  return updateSettings({ [key]: value });
}

export function updateSettings(updates){
  const currentState = getState();
  const next = { ...currentState, ...updates };
  setState(next);
  saveSettings(next);
  localStorage.setItem('crl_settings', JSON.stringify(next));
  emit('settings-changed', next);
}
