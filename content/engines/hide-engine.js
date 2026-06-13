const hiddenTurns = [];

export function apply(turns){
  turns.forEach(turn=>{
    if(!hiddenTurns.includes(turn)){
      hiddenTurns.push(turn);
    }
    turn.style.setProperty('display', 'none', 'important');
    if (turn.parentElement && turn.parentElement.tagName === 'DIV' && turn.parentElement.children.length === 1) {
      turn.parentElement.style.setProperty('display', 'none', 'important');
      turn.parentElement.classList.add('crl-hidden-wrapper');
    }
  });
}

export function restore(){
  hiddenTurns.forEach(turn=>{
    turn.style.display = '';
    if (turn.parentElement && turn.parentElement.classList.contains('crl-hidden-wrapper')) {
      turn.parentElement.style.display = '';
      turn.parentElement.classList.remove('crl-hidden-wrapper');
    }
  });
  hiddenTurns.length = 0;
}

export function getHiddenCount(){
  return hiddenTurns.length;
}
