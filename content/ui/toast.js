import { getState } from '../services/state-manager.js';

export function showToast(title, message, isError = false){
  const state = getState() || {};
  if (state.toast === false) return;

  // Remove existing toast to prevent stacking
  const existing = document.getElementById('crl-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.id = 'crl-toast';
  
  if (isError) {
    toast.classList.add('crl-toast-error');
  }

  toast.innerHTML = `
    <div class="crl-toast-title">${title}</div>
    <div class="crl-toast-message">${message}</div>
  `;
  document.body.appendChild(toast);

  setTimeout(()=>{
    toast.classList.add('hide');
    setTimeout(()=>{
      toast.remove();
    }, 300);
  }, 4000);
}
