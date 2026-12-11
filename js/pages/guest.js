// =========================================================
// MetroRecarga - Páginas: Flujo de recarga sin registro / invitado (HU10)
// Cubre: invitado-datos.html, invitado-pago.html, invitado-resultado.html
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function initGuestDataPage() {
    const state = MR.storage.getState();
    const cardInput = document.getElementById('inv-card');
    const emailInput = document.getElementById('inv-email');
    const form = document.getElementById('inv1-form');

    cardInput.value = state.guestFlow.cardNumber || '000000004821';
    emailInput.value = state.guestFlow.email || 'andrea@correo.com';

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const parsed = MR.formatters.normalizeCardNumber(cardInput.value);
      const email = emailInput.value.trim();

      if (!parsed.valid) {
        MR.ui.showToast('Ingresa un código de tarjeta numérico válido (6 a 12 dígitos).');
        cardInput.focus();
        return;
      }

      if (!MR.formatters.isValidEmail(email)) {
        MR.ui.showToast('Ingresa un correo electrónico válido para recibir el comprobante.');
        emailInput.focus();
        return;
      }

      MR.storage.updateState((st) => {
        st.guestFlow.cardNumber = parsed.normalized;
        st.guestFlow.email = email;
      });
      global.location.href = 'invitado-pago.html';
    });
  }

  function initGuestPaymentPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByNumber } = MR.domain.cards;
    const state = MR.storage.getState();
    const g = state.guestFlow;
    const linked = findCardByNumber(state, g.cardNumber);
    const baseBalance = linked ? Number(linked.balance) : 12.50;

    const amtInput = document.getElementById('inv2-amount');
    const payBtn = document.getElementById('btn-inv-pay');
    const projectedEl = document.getElementById('inv2-projected');
    const scope = document.querySelector('main') || document;
    const methodGroup = document.getElementById('guest-method-group') || scope;

    document.getElementById('inv2-card').textContent = `Tarjeta · ${maskCard(g.cardNumber)}`;
    document.getElementById('inv2-email').textContent = `Comprobante: ${g.email}`;
    amtInput.value = Number(g.amount || 25).toFixed(2);

    MR.ui.bindAmountSelector({
      container: scope,
      inputEl: amtInput,
      onChange: (val) => {
        if (projectedEl) projectedEl.textContent = formatMoney(baseBalance + val);
        if (payBtn) payBtn.textContent = `Pagar ${formatMoney(val)}`;
      }
    });

    const initialGuestMethod = ['Yape', 'Plin', 'Tarjeta bancaria'].includes(g.method)
      ? g.method
      : 'Yape';

    MR.ui.bindRadioOptionRows({
      radioName: 'invMethod',
      container: methodGroup,
      initialValue: initialGuestMethod
    });

    payBtn.addEventListener('click', () => {
      const amount = parseFloat(amtInput.value);
      if (!Number.isFinite(amount) || amount < 1 || amount > 500) {
        MR.ui.showToast('Ingresa un monto entre S/ 1.00 y S/ 500.00.');
        return;
      }

      const checked = methodGroup.querySelector('input[name="invMethod"]:checked');
      const method = checked ? checked.value : 'Yape';
      const current = MR.storage.getState();
      const res = MR.domain.transactions.completeRecharge({
        cardNumber: current.guestFlow.cardNumber,
        amount,
        method,
        email: current.guestFlow.email,
        prefix: 'REC-INV',
        isGuest: true
      });

      if (!res.ok) {
        MR.ui.showToast(res.error);
        return;
      }

      global.location.href = 'invitado-resultado.html';
    });
  }

  function initGuestResultPage() {
    const { formatMoney, maskCard, formatIsoDate } = MR.formatters;
    const state = MR.storage.getState();
    const tx = MR.domain.transactions.findTransaction(state, state.guestFlow.lastTxCode);
    if (!tx) return;

    document.getElementById('inv3-amt').textContent = formatMoney(tx.amount);
    document.getElementById('inv3-card').textContent = `Tarjeta · ${maskCard(tx.cardNumber)}`;
    document.getElementById('inv3-new').textContent = formatMoney(tx.newBalance);
    document.getElementById('inv3-code').textContent = tx.code;
    document.getElementById('inv3-meta').textContent = `${formatIsoDate(tx.date)} · ${tx.time} · ${tx.method}`;
    document.getElementById('inv3-prev').textContent = formatMoney(tx.prevBalance);
    document.getElementById('inv3-rec').textContent = formatMoney(tx.amount);
    document.getElementById('inv3-email').textContent = tx.email;

    const imgBtn = document.getElementById('btn-inv3-img');
    if (imgBtn && MR.ui.downloadReceiptImage) {
      imgBtn.addEventListener('click', () => MR.ui.downloadReceiptImage(tx));
    }

    const pdfBtn = document.getElementById('btn-inv3-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => global.print());
    }
  }

  MR.pages.guest = {
    initGuestDataPage,
    initGuestPaymentPage,
    initGuestResultPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'guest-data') initGuestDataPage();
    if (page === 'guest-payment') initGuestPaymentPage();
    if (page === 'guest-result') initGuestResultPage();
  });
})(window);
