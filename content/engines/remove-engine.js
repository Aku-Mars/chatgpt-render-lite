import { saveAnchor, restoreAnchor } from '../services/dom-utils.js';

const removedTurns = [];

export function apply(turns){
  saveAnchor();
  turns.forEach(turn=>{
    let nodeToRemove = turn;
    if (turn.parentElement && turn.parentElement.tagName === 'DIV' && turn.parentElement.children.length === 1) {
       nodeToRemove = turn.parentElement;
    }
    removedTurns.push({
      node: nodeToRemove,
      parent: nodeToRemove.parentNode,
      nextSibling: nodeToRemove.nextSibling
    });
    nodeToRemove.remove();
  });
  restoreAnchor();
}

export function restoreTurns(count){
  const items = removedTurns.splice(
    Math.max(0, removedTurns.length-count)
  );

  items.forEach(item=>{
    if(item.parent) {
      item.parent.insertBefore(
        item.node,
        item.nextSibling
      );
    }
  });
}

export function restoreAllTurns(){
  while(removedTurns.length){
    const item = removedTurns.pop();
    if(item.parent) {
      item.parent.insertBefore(
        item.node,
        item.nextSibling
      );
    }
  }
}

export function getRemovedCount(){
  return removedTurns.length;
}
