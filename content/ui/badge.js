export function createBadge(){
  const badge = document.createElement('div');
  badge.id = 'crl-badge';
  badge.style.userSelect = 'none';
  badge.innerHTML = '⚡';
  document.body.appendChild(badge);
  return badge;
}

export function updateBadge(visible){
  const badge = document.getElementById('crl-badge');
  if(!badge) return;
  badge.innerHTML = `⚡ ${visible}`;
}
