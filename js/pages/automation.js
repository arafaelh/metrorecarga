// =========================================================
// MetroRecarga - Páginas: Alertas de saldo y Recarga automática (HU03, HU04)
// Cubre: alertas.html, aviso-saldo-bajo.html, recarga-automatica.html
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function initAlertsPage() {
    const { isValidEmail } = MR.formatters;
    const state = MR.storage.getState();
    const params = new URLSearchParams(global.location.search);

    const backBtn = document.getElementById('btn-alerts-back');
    if (backBtn && params.get('from') === 'cuenta') {
      backBtn.href = 'mi-cuenta.html';
      backBtn.textContent = 'Volver a mi cuenta';
    }

    MR.ui.populateCardSelect(document.getElementById('al-card'), state.cards, state.alerts.cardId);

    const enabledEl = document.getElementById('al-enabled');
    const thresholdEl = document.getElementById('al-threshold');
    const emailEl = document.getElementById('al-email');
    const emailChEl = document.getElementById('al-email-ch');
    const pushChEl = document.getElementById('al-push-ch');

    enabledEl.checked = state.alerts.enabled;
    thresholdEl.value = Number(state.alerts.threshold).toFixed(2);
    emailEl.value = state.alerts.email || state.user.email;
    emailChEl.checked = state.alerts.emailChannel;
    pushChEl.checked = state.alerts.pushChannel;

    function syncCheckboxRow(inputEl) {
      const row = inputEl && inputEl.closest('.option-row');
      if (row) row.classList.toggle('selected', inputEl.checked);
    }

    [enabledEl, emailChEl, pushChEl].forEach((el) => {
      syncCheckboxRow(el);
      if (el) el.addEventListener('change', () => syncCheckboxRow(el));
    });

    document.getElementById('alerts-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const enabled = enabledEl.checked;
      const threshold = parseFloat(thresholdEl.value);
      const email = emailEl.value.trim();
      const emailChannel = emailChEl.checked;
      const pushChannel = pushChEl.checked;

      if (!Number.isFinite(threshold) || threshold < 1 || threshold > 100) {
        MR.ui.showToast('Ingresa un umbral entre S/ 1.00 y S/ 100.00.');
        return;
      }

      if (enabled && !emailChannel && !pushChannel) {
        MR.ui.showToast('Selecciona al menos un canal para recibir tus alertas.');
        return;
      }

      if (emailChannel && !isValidEmail(email)) {
        MR.ui.showToast('Ingresa un correo electrónico válido.');
        emailEl.focus();
        return;
      }

      MR.domain.subscriptions.saveAlertsConfig({
        cardId: document.getElementById('al-card').value,
        enabled,
        threshold,
        email,
        emailChannel,
        pushChannel
      });
      MR.ui.showToast('Configuración de alertas guardada.');
    });
  }

  function initLowBalanceAlertPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected, selectActiveCard } = MR.domain.cards;
    const state = MR.storage.getState();
    const card = findCardByIdOrSelected(state, state.alerts.cardId);
    if (!card) return;
    const thr = formatMoney(state.alerts.threshold);

    document.getElementById('noti-push-body').textContent =
      `${card.alias} · ${maskCard(card.number)} tiene saldo por debajo de tu umbral (${thr}). Recarga antes de tu próximo viaje.`;
    document.getElementById('noti-email-to').textContent = state.alerts.email;
    document.getElementById('noti-email-body').textContent =
      `Hola, ${state.user.name}. El saldo de ${card.alias} descendió por debajo de tu umbral de ${thr}. Consulta tu saldo o recarga en línea.`;

    const rechargeLink = document.getElementById('btn-recharge-alert');
    rechargeLink.textContent = `Recargar ${card.alias}`;
    rechargeLink.addEventListener('click', () => {
      selectActiveCard(card.id);
    });
  }

  function initAutoDebitPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected } = MR.domain.cards;
    const params = new URLSearchParams(global.location.search);
    const fromParam = params.get('from');
    const backHref =
      fromParam === 'cuenta'
        ? 'mi-cuenta.html'
        : fromParam === 'detalle'
          ? 'detalle-tarjeta.html'
          : fromParam === 'alertas'
            ? 'alertas.html'
            : 'mis-tarjetas.html';
    const backLabel =
      fromParam === 'cuenta'
        ? 'Volver a mi cuenta'
        : fromParam === 'detalle'
          ? 'Volver al detalle'
          : fromParam === 'alertas'
            ? 'Volver a alertas'
            : 'Volver a mis tarjetas';

    ['btn-back-active', 'btn-back-paused', 'btn-back-canceled'].forEach((id) => {
      const link = document.getElementById(id);
      if (link) {
        link.href = backHref;
        link.textContent = backLabel;
      }
    });

    // Estado de vista temporal al editar desde 'activa' o 'pausada' sin destruir el estado guardado
    let editingFromStatus = null;

    function renderAutoDebit() {
      const state = MR.storage.getState();
      const d = state.autoDebit;
      const card = findCardByIdOrSelected(state, d.cardId);
      if (!card) return;
      const viewStatus = editingFromStatus ? 'afiliar' : d.status;
      const bankCardLabel = d.bankCard || MR.constants.DEFAULT_BANK_CARD;

      ['afiliar', 'activa', 'pausada', 'cancelada'].forEach((v) => {
        document.getElementById('view-' + v).classList.toggle('hidden', viewStatus !== v);
      });

      const titles = {
        afiliar: editingFromStatus
          ? ['Editar suscripción', 'Recarga automática', 'Actualiza tu tarjeta, umbral, monto o tope mensual.']
          : ['Afiliación', 'Recarga automática', 'Configura cuándo y cuánto recargar.'],
        activa: ['Suscripción activa', 'Recarga automática', `${card.alias} · ${maskCard(card.number)}`],
        pausada: ['Suscripción pausada', 'Recarga en pausa', `${card.alias} · ${maskCard(card.number)}`],
        cancelada: ['Suscripción cancelada', 'Débito desactivado', `${card.alias} · ${maskCard(card.number)}`]
      };
      const [ey, ti, su] = titles[viewStatus] || titles.afiliar;
      document.getElementById('ad-eyebrow').textContent = ey;
      document.getElementById('ad-title').textContent = ti;
      document.getElementById('ad-subtitle').textContent = su;

      MR.ui.populateCardSelect(document.getElementById('ad-card'), state.cards, d.cardId);
      document.getElementById('ad-threshold').value = Number(d.threshold).toFixed(2);
      document.getElementById('ad-amount').value = Number(d.amount).toFixed(2);
      document.getElementById('ad-cap').value = Number(d.monthlyCap).toFixed(2);

      const adBankEl = document.getElementById('ad-bank-card');
      if (adBankEl) adBankEl.textContent = bankCardLabel;
      const actBankEl = document.getElementById('act-bank-card');
      if (actBankEl) actBankEl.textContent = bankCardLabel;
      const pauBankEl = document.getElementById('pau-bank-card');
      if (pauBankEl) pauBankEl.textContent = bankCardLabel;

      const cancelAfiliarBtn = document.getElementById('btn-cancel-afiliar');
      if (cancelAfiliarBtn) {
        cancelAfiliarBtn.textContent = editingFromStatus ? 'Cancelar edición' : 'Cancelar';
      }

      // Estado Activa
      document.getElementById('act-amount').textContent = `${formatMoney(d.amount)} por recarga`;
      document.getElementById('act-threshold').textContent = `Cuando el saldo sea menor a ${formatMoney(d.threshold)}.`;
      document.getElementById('act-card').textContent = `${card.alias} · ${maskCard(card.number)}`;
      document.getElementById('act-cap').textContent = formatMoney(d.monthlyCap);
      document.getElementById('act-spent').textContent = formatMoney(d.monthlySpent);
      document.getElementById('act-avail').textContent = formatMoney(Math.max(0, d.monthlyCap - d.monthlySpent));

      // Estados Pausada y Cancelada
      document.getElementById('pau-amount').textContent = formatMoney(d.amount);
      document.getElementById('pau-threshold').textContent = `Menor a ${formatMoney(d.threshold)}`;
      document.getElementById('pau-cap').textContent = formatMoney(d.monthlyCap);
      document.getElementById('can-card').textContent = `${card.alias} · ${maskCard(card.number)}`;
    }

    function changeStatus(status, msg) {
      editingFromStatus = null;
      MR.domain.subscriptions.setAutoDebitStatus(status);
      renderAutoDebit();
      if (msg) MR.ui.showToast(msg);
    }

    function startEditing(previousStatus) {
      editingFromStatus = previousStatus;
      renderAutoDebit();
    }

    function cancelSub() {
      if (global.confirm('¿Deseas cancelar definitivamente la suscripción de débito automático?')) {
        changeStatus('cancelada', 'Suscripción de débito automático cancelada.');
      }
    }

    document.getElementById('afiliar-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const threshold = parseFloat(document.getElementById('ad-threshold').value);
      const amount = parseFloat(document.getElementById('ad-amount').value);
      const monthlyCap = parseFloat(document.getElementById('ad-cap').value);

      if (!Number.isFinite(threshold) || threshold < 1 || threshold > 50) {
        MR.ui.showToast('El umbral debe estar entre S/ 1.00 y S/ 50.00.');
        return;
      }
      if (!Number.isFinite(amount) || amount < 5 || amount > 100) {
        MR.ui.showToast('El monto por recarga debe estar entre S/ 5.00 y S/ 100.00.');
        return;
      }
      if (!Number.isFinite(monthlyCap) || monthlyCap < 20 || monthlyCap > 500) {
        MR.ui.showToast('El tope mensual debe estar entre S/ 20.00 y S/ 500.00.');
        return;
      }
      if (amount > monthlyCap) {
        MR.ui.showToast('El monto de cada recarga no puede superar el tope mensual.');
        return;
      }

      const wasEditing = Boolean(editingFromStatus);
      const nextStatus = editingFromStatus === 'pausada' ? 'pausada' : 'activa';
      editingFromStatus = null;

      MR.domain.subscriptions.saveAutoDebitConfig({
        cardId: document.getElementById('ad-card').value,
        threshold,
        amount,
        monthlyCap,
        status: nextStatus
      });
      renderAutoDebit();
      MR.ui.showToast(wasEditing ? 'Configuración de recarga automática actualizada.' : 'Recarga automática activada.');
    });

    const cancelAfiliarBtn = document.getElementById('btn-cancel-afiliar');
    if (cancelAfiliarBtn) {
      cancelAfiliarBtn.addEventListener('click', () => {
        if (editingFromStatus) {
          editingFromStatus = null;
          renderAutoDebit();
        } else {
          global.location.href = backHref;
        }
      });
    }

    document.getElementById('btn-edit-active').addEventListener('click', () => startEditing('activa'));
    document.getElementById('btn-edit-paused').addEventListener('click', () => startEditing('pausada'));
    document.getElementById('btn-pause').addEventListener('click', () => changeStatus('pausada', 'Recarga automática pausada.'));
    document.getElementById('btn-resume').addEventListener('click', () => changeStatus('activa', 'Recarga automática reanudada.'));
    document.getElementById('btn-reafiliar').addEventListener('click', () => changeStatus('afiliar'));
    document.getElementById('btn-cancel-from-active').addEventListener('click', cancelSub);
    document.getElementById('btn-cancel-from-paused').addEventListener('click', cancelSub);

    renderAutoDebit();
  }

  MR.pages.automation = {
    initAlertsPage,
    initLowBalanceAlertPage,
    initAutoDebitPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'alerts') initAlertsPage();
    if (page === 'low-balance-alert') initLowBalanceAlertPage();
    if (page === 'auto-debit') initAutoDebitPage();
  });
})(window);
