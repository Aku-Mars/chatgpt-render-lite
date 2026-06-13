export function openFeaturesModal(){
  const modal = document.createElement('div');
  modal.id = 'crl-features-modal';
  modal.innerHTML = `
    <div class="crl-modal-content">
      <div class="crl-modal-scroll">
        <h2>⚡ Chatgpt Render Lite — Guide</h2>

        <div class="crl-modal-section-title">Performance Modes</div>
        <ul>
          <li><strong>Focus <kbd>Alt+1</kbd></strong> — Shows only the latest pair. Maximum rendering speed for simple Q&A sessions.</li>
          <li><strong>Coding <kbd>Alt+2</kbd></strong> — Keeps 4 recent pairs visible. Ideal for iterative code development with enough context.</li>
          <li><strong>Reading <kbd>Alt+3</kbd></strong> — Displays 10 pairs. Perfect for reviewing long research threads and articles.</li>
          <li><strong>Ultra <kbd>Alt+4</kbd></strong> — Renders only 1 single turn. Extreme mode for maximum browser performance.</li>
          <li><strong>None <kbd>Alt+0</kbd></strong> — Restores all messages. Disables truncation while keeping the extension active.</li>
        </ul>

        <div class="crl-modal-section-title">Rendering Engines</div>
        <ul>
          <li><strong>Remove (Aggressive)</strong> — Physically detaches older messages from the DOM tree. Delivers the absolute best RAM and CPU savings. Messages can be restored via "Restore All".</li>
          <li><strong>Hide (Safe)</strong> — Visually hides messages using CSS <code>display:none</code>. Uses slightly more memory but keeps all data fully intact in the DOM.</li>
        </ul>

        <div class="crl-modal-section-title">Toggle Controls</div>
        <ul>
          <li><strong>Enable Extension</strong> — Master ON/OFF switch. When disabled, all messages are restored instantly.</li>
          <li><strong>Toast Notifications</strong> — Show/hide the floating notification popups when actions are performed.</li>
          <li><strong>Hide TOC Navigator</strong> — Hides ChatGPT's built-in Table of Contents sidebar that appears on long chats.</li>
          <li><strong>Auto Hide Panel</strong> — Panel automatically hides 1 second after your cursor leaves it.</li>
          <li><strong>Dark Theme</strong> — Toggle between dark and light panel appearance.</li>
        </ul>

        <div class="crl-modal-section-title">Actions</div>
        <ul>
          <li><strong>Show Older</strong> — Reveals 2 additional message pairs from the hidden stack.</li>
          <li><strong>Restore All</strong> — Instantly un-hides all removed or hidden turns and sets mode to None.</li>
          <li><strong>Load Older (in-chat button)</strong> — The button above your chat messages. Loads both locally hidden messages and triggers ChatGPT's native API to fetch older server-side messages.</li>
        </ul>

        <div class="crl-modal-section-title">Keyboard Shortcuts</div>
        <div class="crl-shortcuts-grid">
          <kbd>Alt + 1</kbd><span>Focus Mode</span>
          <kbd>Alt + 2</kbd><span>Coding Mode</span>
          <kbd>Alt + 3</kbd><span>Reading Mode</span>
          <kbd>Alt + 4</kbd><span>Ultra Mode</span>
          <kbd>Alt + 0</kbd><span>Restore All</span>
        </div>

        <button id="crl-close-modal">Close</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.remove();
  });

  const closeBtn = document.getElementById('crl-close-modal');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      modal.remove();
    });
  }
}
