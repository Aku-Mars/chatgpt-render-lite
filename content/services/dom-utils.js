// DOM & Runtime Helpers for Chatgpt Render Lite

const TURN_SELECTOR = 'section[data-testid^="conversation-turn-"]';

// 1. DOM Ready Helpers
export async function waitForDOM(){
  return new Promise(resolve=>{
    if(document.body){
      resolve();
      return;
    }
    const interval = setInterval(()=>{
      if(document.body){
        clearInterval(interval);
        resolve();
      }
    }, 100);
  });
}

export async function waitForChatGPT(){
  return new Promise(resolve=>{
    const interval = setInterval(()=>{
      const turns = document.querySelectorAll(TURN_SELECTOR);
      if(turns.length){
        clearInterval(interval);
        resolve();
      }
    }, 300);
  });
}

// 2. DOM Cache Manager
let turnCache = [];

export function setTurnCache(turns){
  turnCache = turns;
}

export function getTurnCache(){
  return turnCache;
}

export function clearTurnCache(){
  turnCache = [];
}

// 3. Scroll Anchor Manager
let scrollAnchor = 0;

export function saveAnchor(){
  scrollAnchor = window.scrollY;
}

export function restoreAnchor(){
  requestAnimationFrame(()=>{
    window.scrollTo({
      top: scrollAnchor,
      behavior: 'instant'
    });
  });
}

// 4. Observer Manager
let observer = null;

export function setObserver(instance){
  observer = instance;
}

export function getObserver(){
  return observer;
}

export function disconnectObserver(){
  if(observer){
    observer.disconnect();
  }
}

// 5. Apply Guard (Prevents recursive DOM mutation loops)
let applyCounter = 0;

export function startApply(){
  applyCounter++;
}

export function endApply(){
  applyCounter--;
}

export function isApplying(){
  return applyCounter > 0;
}

// 6. Safe Runner & Error Handler
export function handleError(error){
  console.error('[CRL]', error);
}

export function safeRun(callback){
  try {
    callback();
  } catch(error) {
    handleError(error);
  }
}
