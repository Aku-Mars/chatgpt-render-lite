import { setObserver, isApplying, safeRun } from './services/dom-utils.js';

let timeout;

export function startObserver(callback){
  const observer = new MutationObserver(()=>{
    if(isApplying()) return;

    clearTimeout(timeout);
    timeout = setTimeout(()=>{
      safeRun(callback);
    }, 250);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  setObserver(observer);
  return observer;
}
