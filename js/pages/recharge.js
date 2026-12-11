// =========================================================
// MetroRecarga - Páginas: Flujo de recarga autenticada y pasarelas (HU02)
// Cubre: recarga-monto.html, recarga-pago.html, pasarela-billetera.html,
//        pasarela-tarjeta.html, recarga-exitosa.html, pago-no-completado.html
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function resolveBankCardLabel(rawInput, state) {
    const digits = String(rawInput || '').replace(/\D/g, '');
    if (digits.length >= 4) {
      return `Débito · •••• ${digits.slice(-4)}`;
    }
    return (state.autoDebit && state.autoDebit.bankCard) || MR.constants.DEFAULT_BANK_CARD;
  }

  function initRechargeAmountPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { getSelectedCard } = MR.domain.cards;
    const state = MR.storage.getState();
    const card = getSelectedCard(state);
    if (!card) return;
    const amtInput = document.getElementById('rc-amount');
    const nextBtn = document.getElementById('btn-next-step');
    const projectedEl = document.getElementById('rc-projected');
    const scope = document.querySelector('main') || document;

    document.getElementById('rc-card-name').textContent = `${card.alias} · ${maskCard(card.number)}`;
    document.getElementById('rc-card-bal').textContent = `Saldo actual: ${formatMoney(card.balance)}`;
    amtInput.value = Number(state.pendingRecharge.amount || 25).toFixed(2);

    MR.ui.bindAmountSelector({
      container: scope,
      inputEl: amtInput,
      onChange: (val) => {
        if (projectedEl) projectedEl.textContent = formatMoney(card.balance + val);
        if (nextBtn) nextBtn.textContent = `Continuar con ${formatMoney(val)}`;
      }
    });

    nextBtn.addEventListener('click', () => {
      const amount = parseFloat(amtInput.value);
      if (!Number.isFinite(amount) || amount < 1 || amount > 500) {
        MR.ui.showToast('Ingresa un monto entre S/ 1.00 y S/ 500.00.');
        return;
      }
      MR.storage.updateState((st) => {
        st.pendingRecharge.cardId = card.id;
        st.pendingRecharge.amount = amount;
      });
      global.location.href = 'recarga-pago.html';
    });
  }

  function initRechargePaymentPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected } = MR.domain.cards;
    const state = MR.storage.getState();
    const card = findCardByIdOrSelected(state, state.pendingRecharge.cardId);
    if (!card) return;
    const amount = Number(state.pendingRecharge.amount || 25);
    const payGroup = document.getElementById('pay-method-group') || document.querySelector('main');

    document.getElementById('rp-card').textContent = `${card.alias} · ${maskCard(card.number)}`;
    document.getElementById('rp-bal').textContent = `Saldo actual: ${formatMoney(card.balance)}`;
    document.getElementById('rp-amt').textContent = formatMoney(amount);
    document.getElementById('rp-total').textContent = formatMoney(amount);
    document.getElementById('btn-go-gateway').textContent = `Pagar ${formatMoney(amount)}`;

    const savedMethod = state.pendingRecharge.method;
    const initialMethod =
      savedMethod === 'Yape' || savedMethod === 'Plin'
        ? savedMethod
        : savedMethod
          ? 'Tarjeta bancaria'
          : 'Yape';

    MR.ui.bindRadioOptionRows({
      radioName: 'payMethod',
      container: payGroup,
      initialValue: initialMethod
    });

    document.getElementById('btn-go-gateway').addEventListener('click', () => {
      const checked = payGroup.querySelector('input[name="payMethod"]:checked');
      const method = checked ? checked.value : 'Yape';
      if (method === 'Yape' || method === 'Plin') {
        MR.storage.updateState((st) => {
          st.pendingRecharge.method = method;
          st.pendingRecharge.walletType = method;
        });
        global.location.href = 'pasarela-billetera.html';
      } else {
        MR.storage.updateState((st) => {
          st.pendingRecharge.method = (st.autoDebit && st.autoDebit.bankCard) || MR.constants.DEFAULT_BANK_CARD;
        });
        global.location.href = 'pasarela-tarjeta.html';
      }
    });
  }

  function initGatewayWalletPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected } = MR.domain.cards;
    const state = MR.storage.getState();
    const card = findCardByIdOrSelected(state, state.pendingRecharge.cardId);
    if (!card) return;
    const amount = Number(state.pendingRecharge.amount || 25);
    const wallet = state.pendingRecharge.walletType || 'Yape';
    const walletGroup = document.getElementById('wallet-method-group') || document.querySelector('main');
    const confirmBtn = document.getElementById('btn-confirm-wallet');

    document.getElementById('pb-card-label').textContent = `RECARGA · ${card.alias.toUpperCase()} (${maskCard(card.number)})`;
    document.getElementById('pb-amount').textContent = formatMoney(amount);

    MR.ui.bindRadioOptionRows({
      radioName: 'wallet',
      container: walletGroup,
      initialValue: wallet,
      onChange: (selectedWallet) => {
        if (confirmBtn) confirmBtn.textContent = `Continuar con ${selectedWallet}`;
      }
    });

    confirmBtn.addEventListener('click', () => {
      const checked = walletGroup.querySelector('input[name="wallet"]:checked');
      const chosenWallet = checked ? checked.value : wallet;
      const res = MR.domain.transactions.completeRecharge({
        cardId: card.id,
        amount,
        method: chosenWallet,
        prefix: 'REC',
        isGuest: false
      });

      if (!res.ok) {
        MR.ui.showToast(res.error);
        return;
      }

      global.location.href = 'recarga-exitosa.html';
    });
  }

  function initGatewayCardPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected } = MR.domain.cards;
    const state = MR.storage.getState();
    const card = findCardByIdOrSelected(state, state.pendingRecharge.cardId);
    if (!card) return;
    const amount = Number(state.pendingRecharge.amount || 25);

    document.getElementById('pt-card-label').textContent = `${card.alias} · ${maskCard(card.number)}`;
    document.getElementById('pt-total').textContent = `Total: ${formatMoney(amount)}`;
    document.getElementById('btn-pay-bank').textContent = `Pagar ${formatMoney(amount)}`;

    const holderInput = document.getElementById('bk-name');
    if (holderInput && state.user && state.user.name && state.user.name !== 'Andrea') {
      holderInput.value = state.user.name;
    }

    document.getElementById('bank-pay-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const cvv = document.getElementById('bk-cvv').value.trim();
      const cardNumInput = document.getElementById('bk-num');
      const current = MR.storage.getState();
      const methodLabel = resolveBankCardLabel(cardNumInput && cardNumInput.value, current);

      // Conserva el monto y método utilizado en el estado para reintento o cambio de método
      MR.storage.updateState((st) => {
        st.pendingRecharge.cardId = card.id;
        st.pendingRecharge.amount = amount;
        st.pendingRecharge.method = methodLabel;
      });

      // Flujo alternativo 03B (Pago no completado) si CVV es 000 o no tiene 3-4 dígitos
      if (!/^\d{3,4}$/.test(cvv) || cvv === '000') {
        global.location.href = 'pago-no-completado.html';
        return;
      }

      const res = MR.domain.transactions.completeRecharge({
        cardId: card.id,
        amount,
        method: methodLabel,
        prefix: 'REC',
        isGuest: false
      });

      if (!res.ok) {
        MR.ui.showToast(res.error);
        return;
      }

      global.location.href = 'recarga-exitosa.html';
    });
  }

  function initRechargeSuccessPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const state = MR.storage.getState();
    const tx = MR.domain.transactions.findTransaction(state, state.lastCompletedTxCode);
    if (!tx) return;

    document.getElementById('ok-amount').textContent = formatMoney(tx.amount);
    document.getElementById('ok-card').textContent = `${tx.alias} · ${maskCard(tx.cardNumber)}`;
    document.getElementById('ok-prev').textContent = formatMoney(tx.prevBalance);
    document.getElementById('ok-amt-row').textContent = formatMoney(tx.amount);
    document.getElementById('ok-new').textContent = formatMoney(tx.newBalance);
    document.getElementById('ok-code').textContent = tx.code;
    document.getElementById('ok-email').textContent = tx.email;
    document.getElementById('btn-see-receipt').href = `comprobante.html?code=${encodeURIComponent(tx.code)}`;
  }

  function initPaymentFailedPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected } = MR.domain.cards;
    const state = MR.storage.getState();
    const card = findCardByIdOrSelected(state, state.pendingRecharge.cardId);
    if (!card) return;
    const failedAmount = Number(state.pendingRecharge.amount || 25);
    const rawMethod = state.pendingRecharge.method;
    const displayMethod =
      rawMethod === 'Tarjeta bancaria' || !rawMethod
        ? (state.autoDebit && state.autoDebit.bankCard) || MR.constants.DEFAULT_BANK_CARD
        : rawMethod;

    document.getElementById('err-amt').textContent = formatMoney(failedAmount);
    document.getElementById('err-card').textContent = `${card.alias} · ${maskCard(card.number)}`;

    const methodEl = document.getElementById('err-method');
    if (methodEl) {
      methodEl.textContent = displayMethod;
    }

    const retryBtn = document.getElementById('btn-retry-pay');
    if (retryBtn) {
      const isWallet = displayMethod === 'Yape' || displayMethod === 'Plin';
      retryBtn.href = isWallet ? 'pasarela-billetera.html' : 'pasarela-tarjeta.html';
    }
  }

  MR.pages.recharge = {
    initRechargeAmountPage,
    initRechargePaymentPage,
    initGatewayWalletPage,
    initGatewayCardPage,
    initRechargeSuccessPage,
    initPaymentFailedPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'recharge-amount') initRechargeAmountPage();
    if (page === 'recharge-payment') initRechargePaymentPage();
    if (page === 'gateway-wallet') initGatewayWalletPage();
    if (page === 'gateway-card') initGatewayCardPage();
    if (page === 'recharge-success') initRechargeSuccessPage();
    if (page === 'payment-failed') initPaymentFailedPage();
  });
})(window);
