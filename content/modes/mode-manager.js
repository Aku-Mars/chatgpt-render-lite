import { getPairs, getAllTurns } from '../services/turn-manager.js';
import { getState } from '../services/state-manager.js';

export const MODE_PRESETS = {
  focus: {
    pairs: 1
  },
  coding: {
    pairs: 4
  },
  reading: {
    pairs: 10
  },
  ultra: {
    turns: 1
  }
};

export function applyMode(mode, engine){
  const preset = MODE_PRESETS[mode];
  if(!preset) return; // Handle 'none' or unknown modes gracefully

  const state = getState() || {};
  const offset = state.visibleOffset || 0;

  if(preset.pairs){
    const pairs = getPairs();
    const allowed = preset.pairs + offset;
    const pairsToHide = pairs.slice(
      0,
      Math.max(0, pairs.length - allowed)
    );

    const turns = [];
    pairsToHide.forEach(pair=>{
      if(pair.user) turns.push(pair.user);
      if(pair.assistant) turns.push(pair.assistant);
    });

    engine.apply(turns);
    return;
  }

  if(preset.turns){
    const turns = getAllTurns();
    const allowed = preset.turns + (offset * 2); // 1 pair = 2 turns
    engine.apply(
      turns.slice(
        0,
        Math.max(0, turns.length - allowed)
      )
    );
  }
}
