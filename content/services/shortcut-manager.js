// 1. Simple Event Bus (Pub/Sub)
const events = {};

export function on(event, callback){
  if(!events[event]){
    events[event] = [];
  }
  events[event].push(callback);
}

export function emit(event, payload){
  if(!events[event]) return;
  events[event].forEach(callback => callback(payload));
}

// 2. Keyboard Shortcut Manager
export function initShortcuts(handlers){
  window.addEventListener('keydown', event=>{
    if(!event.altKey) return;

    switch(event.key){
      case '1':
        handlers.focus();
        break;
      case '2':
        handlers.coding();
        break;
      case '3':
        handlers.reading();
        break;
      case '4':
        handlers.ultra();
        break;
      case '0':
        handlers.restore();
        break;
    }
  });
}
