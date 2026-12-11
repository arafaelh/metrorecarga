// =========================================================
// MetroRecarga - Dominio: Recargas, transacciones e historial
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.domain = MR.domain || {};

  function completeRecharge(options) {
    const opts = options || {};
    const amount = Number(opts.amount);
    if (!Number.isFinite(amount) || amount < 1) {
      return { ok: false, error: 'Ingresa un monto mayor o igual a S/ 1.00.' };
    }

    const state = MR.storage.getState();
    const { getLimaTimestamp, generateTxCode } = MR.formatters;
    const { findCardByIdOrSelected, findCardByNumber } = MR.domain.cards;
    const isGuest = Boolean(opts.isGuest);
    const ts = getLimaTimestamp();

    let targetCard = null;
    let cardNumber = '';

    if (isGuest) {
      cardNumber = String(opts.cardNumber || state.guestFlow.cardNumber || '').padStart(12, '0');
      targetCard = findCardByNumber(state, cardNumber);
    } else {
      targetCard = findCardByIdOrSelected(state, opts.cardId || state.pendingRecharge.cardId);
      cardNumber = targetCard ? targetCard.number : String(opts.cardNumber || '').padStart(12, '0');
    }

    const prevBalance = targetCard ? Number(targetCard.balance) : 12.50;
    const newBalance = Number((prevBalance + amount).toFixed(2));

    if (targetCard) {
      targetCard.balance = newBalance;
      targetCard.updatedAt = ts.full;
    }

    const method = opts.method || (isGuest ? state.guestFlow.method : state.pendingRecharge.method) || MR.constants.DEFAULT_BANK_CARD;
    const email = opts.email || (isGuest ? state.guestFlow.email : state.user.email);
    const prefix = opts.prefix || (isGuest ? 'REC-INV' : 'REC');

    const tx = {
      code: generateTxCode(prefix),
      date: ts.isoDate,
      time: ts.timeStr,
      alias: targetCard ? targetCard.alias : 'Tarjeta',
      cardNumber,
      amount,
      prevBalance,
      newBalance,
      method,
      status: 'Completada',
      email
    };

    state.transactions.unshift(tx);

    if (isGuest) {
      state.guestFlow.amount = amount;
      state.guestFlow.method = method;
      state.guestFlow.lastTxCode = tx.code;
    } else {
      state.pendingRecharge.amount = amount;
      state.pendingRecharge.method = method;
      state.lastCompletedTxCode = tx.code;
    }

    MR.storage.saveState(state);
    return { ok: true, tx, state };
  }

  function findTransaction(state, code) {
    if (code) {
      const match = state.transactions.find((t) => t.code === code);
      if (match) return match;
    }
    return state.transactions[0] || null;
  }

  function getFilteredTransactions(state, customFilter) {
    const f = customFilter || state.historyFilter || { from: '', to: '', alias: 'all', order: 'desc' };
    const list = state.transactions.filter((tx) => {
      const mFrom = !f.from || tx.date >= f.from;
      const mTo = !f.to || tx.date <= f.to;
      const mAlias = !f.alias || f.alias === 'all' || tx.alias === f.alias;
      return mFrom && mTo && mAlias;
    });

    list.sort((a, b) =>
      f.order === 'asc'
        ? (a.date + a.time).localeCompare(b.date + b.time)
        : (b.date + b.time).localeCompare(a.date + a.time)
    );

    return list;
  }

  function saveHistoryFilter(filter) {
    return MR.storage.updateState((state) => {
      state.historyFilter = {
        from: filter.from || '',
        to: filter.to || '',
        alias: filter.alias || 'all',
        order: filter.order || 'desc'
      };
    });
  }

  function resetHistoryFilter() {
    return saveHistoryFilter({ from: '', to: '', alias: 'all', order: 'desc' });
  }

  MR.domain.transactions = {
    completeRecharge,
    findTransaction,
    getFilteredTransactions,
    saveHistoryFilter,
    resetHistoryFilter
  };
})(window);
