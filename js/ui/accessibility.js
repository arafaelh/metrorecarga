// =========================================================
// MetroRecarga - UI: Preferencias de lectura y Accesibilidad (HU09)
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.ui = MR.ui || {};

  function applyAccessibility() {
    const state = MR.storage.getState();
    const hc = Boolean(state.accessibility.highContrast);
    const lt = Boolean(state.accessibility.largeText);
    document.documentElement.classList.toggle('high-contrast', hc);
    document.documentElement.classList.toggle('large-text', lt);

    const btn = document.getElementById('open-a11y-modal');
    if (btn) {
      const anyActive = hc || lt;
      btn.classList.toggle('active', anyActive);
      btn.textContent = anyActive ? 'Aa Accesibilidad activada' : 'Aa Accesibilidad';
    }
  }

  function injectAccessibilityModal() {
    if (document.getElementById('a11y-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'a11y-modal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'a11y-modal-title');
    modal.innerHTML = `
      <div class="modal-card">
        <div class="eyebrow">Preferencias de lectura</div>
        <h2 id="a11y-modal-title" class="mb-xs">Accesibilidad</h2>
        <p class="muted mb-md">Elige cómo quieres ver y usar la plataforma.</p>

        <label class="option-row" for="chk-high-contrast">
          <div>
            <strong>Alto contraste</strong>
            <div class="muted text-sm">Fondos y textos con mayor contraste (blanco y negro).</div>
          </div>
          <input id="chk-high-contrast" type="checkbox" class="check-lg">
        </label>

        <label class="option-row" for="chk-large-text">
          <div>
            <strong>Texto ampliado</strong>
            <div class="muted text-sm">Tipografía más grande y controles más amplios.</div>
          </div>
          <input id="chk-large-text" type="checkbox" class="check-lg">
        </label>

        <div class="alert alert-info text-sm">
          Las opciones se aplican a todas las pantallas sin borrar los datos que ya ingresaste.
        </div>

        <div class="btn-stack">
          <button id="btn-apply-a11y" type="button" class="btn btn-primary btn-block">Aplicar preferencias</button>
          <button id="btn-cancel-a11y" type="button" class="btn btn-outline btn-block">Cancelar</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    const hcChk = document.getElementById('chk-high-contrast');
    const ltChk = document.getElementById('chk-large-text');

    function syncA11yRows() {
      [hcChk, ltChk].forEach((chk) => {
        const row = chk && chk.closest('.option-row');
        if (row) row.classList.toggle('selected', chk.checked);
      });
    }

    [hcChk, ltChk].forEach((chk) => {
      if (chk) chk.addEventListener('change', syncA11yRows);
    });

    const openBtn = document.getElementById('open-a11y-modal');
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const state = MR.storage.getState();
        hcChk.checked = Boolean(state.accessibility.highContrast);
        ltChk.checked = Boolean(state.accessibility.largeText);
        syncA11yRows();
        modal.classList.add('open');
      });
    }

    document.getElementById('btn-apply-a11y').addEventListener('click', () => {
      const state = MR.storage.getState();
      state.accessibility.highContrast = hcChk.checked;
      state.accessibility.largeText = ltChk.checked;
      MR.storage.saveState(state);
      applyAccessibility();
      modal.classList.remove('open');
      MR.ui.showToast('Preferencias de accesibilidad aplicadas.');
    });

    document.getElementById('btn-cancel-a11y').addEventListener('click', () => {
      modal.classList.remove('open');
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        modal.classList.remove('open');
      }
    });
  }

  MR.ui.applyAccessibility = applyAccessibility;
  MR.ui.injectAccessibilityModal = injectAccessibilityModal;
})(window);
