// Custom Select Component — Styled dropdown with animated options
// Keeps a hidden native <select> for ID/value/event compatibility

export function createCustomSelect(id, options) {
  return `
    <div class="crl-select-wrapper" data-for="${id}">
      <select id="${id}" class="crl-select-native">
        ${options.map(o => `<option value="${o.value}">${o.icon} ${o.label}</option>`).join('')}
      </select>
      <div class="crl-select-trigger" tabindex="0">
        <span class="crl-select-display">${options[0].icon} ${options[0].label}</span>
        <svg class="crl-select-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M6 9l6 6 6-6"/></svg>
      </div>
      <div class="crl-select-dropdown">
        ${options.map(o => `
          <div class="crl-select-option" data-value="${o.value}">
            <span class="crl-opt-icon">${o.icon}</span>
            <div class="crl-opt-info">
              <span class="crl-opt-label">${o.label}</span>
              ${o.desc ? `<span class="crl-opt-desc">${o.desc}</span>` : ''}
            </div>
            <svg class="crl-opt-check" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M20 6L9 17l-5-5"/></svg>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function initCustomSelects() {
  document.querySelectorAll('.crl-select-wrapper').forEach(wrapper => {
    if (wrapper._crlInit) return;
    wrapper._crlInit = true;

    const select = wrapper.querySelector('select');
    const trigger = wrapper.querySelector('.crl-select-trigger');
    const dropdown = wrapper.querySelector('.crl-select-dropdown');
    const display = wrapper.querySelector('.crl-select-display');

    function syncVisual() {
      const val = select.value;
      const opt = wrapper.querySelector(`.crl-select-option[data-value="${val}"]`);
      if (opt) {
        const icon = opt.querySelector('.crl-opt-icon').textContent;
        const label = opt.querySelector('.crl-opt-label').textContent;
        display.textContent = `${icon} ${label}`;
        wrapper.querySelectorAll('.crl-select-option').forEach(o => {
          o.classList.toggle('active', o.dataset.value === val);
        });
      }
    }

    syncVisual();

    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.crl-select-wrapper.open').forEach(w => {
        if (w !== wrapper) w.classList.remove('open');
      });
      wrapper.classList.toggle('open');
    });

    wrapper.querySelectorAll('.crl-select-option').forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        select.value = opt.dataset.value;
        syncVisual();
        wrapper.classList.remove('open');
        select.dispatchEvent(new Event('change', { bubbles: true }));
      });
    });

    select._syncVisual = syncVisual;
  });

  if (!window._crlSelectClose) {
    window._crlSelectClose = true;
    document.addEventListener('click', () => {
      document.querySelectorAll('.crl-select-wrapper.open').forEach(w => w.classList.remove('open'));
    });
  }
}

export function syncCustomSelect(id) {
  const el = document.getElementById(id);
  if (el && el._syncVisual) el._syncVisual();
}
