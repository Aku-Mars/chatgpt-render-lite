import * as HideEngine from './hide-engine.js';
import * as RemoveEngine from './remove-engine.js';

export function getEngine(engine){
  if(engine === 'remove') return RemoveEngine;
  return HideEngine;
}
