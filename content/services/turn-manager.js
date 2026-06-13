import { getTurnCache, setTurnCache, clearTurnCache } from './dom-utils.js';
import { restoreTurns } from '../engines/remove-engine.js';

export { clearTurnCache };

const TURN_SELECTOR = 'section[data-testid^="conversation-turn-"]';

// 1. Turn Query Helpers
export function getAllTurns(){
  const cache = getTurnCache();
  if(cache.length){
    return cache;
  }

  const turns = [
    ...document.querySelectorAll(TURN_SELECTOR)
  ];
  setTurnCache(turns);
  return turns;
}

export function getVisibleTurns(){
  return getAllTurns().filter(turn => turn.offsetParent !== null);
}

export function getTurnCount(){
  return getAllTurns().length;
}

// 2. Pair Manager
export function getPairs(){
  const turns = getAllTurns();
  const pairs = [];
  for(let i = 0; i < turns.length; i += 2){
    pairs.push({
      user: turns[i],
      assistant: turns[i+1]
    });
  }
  return pairs;
}

// 3. Restore Manager
export function showOlder(){
  restoreTurns(10);
}

export function showMore(count){
  restoreTurns(count);
}

// 4. Metrics Creator
export function createMetrics(total, hidden){
  return {
    total,
    hidden,
    visible: total - hidden,
    savedPercent: total > 0 ? Math.round((hidden/total) * 100) : 0
  };
}
