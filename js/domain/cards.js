// =========================================================
// MetroRecarga - Dominio: Gestión de tarjetas
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.domain = MR.domain || {};

  function getSelectedCard(state) {
    return state.cards.find((c) => c.id === state.selectedCardId) || state.cards[0];
  }

  function findCardByIdOrSelected(state, cardId) {
    if (cardId) {
      const found = state.cards.find((c) => c.id === cardId);
      if (found) return found;
    }
    return getSelectedCard(state);
  }

  function findCardByNumber(state, cardNumber) {
    const padded = String(cardNumber || '').replace(/\D/g, '').padStart(12, '0');
    return state.cards.find((c) => c.number === padded) || null;
  }

  function buildPublicCardFallback(cardNumber) {
    const { TARIFF_CATALOG } = MR.constants;
    const { getLimaTimestamp } = MR.formatters;
    const regular = TARIFF_CATALOG.regular;
    return {
      id: null,
      alias: 'Tarjeta',
      number: (String(cardNumber || '000000004821').replace(/\D/g, '') || '000000004821').padStart(12, '0'),
      balance: 12.50,
      tariffType: regular.tariffType,
      tariffProfile: regular.tariffProfile,
      tariffExpiry: regular.tariffExpiry,
      updatedAt: getLimaTimestamp().full
    };
  }

  function selectActiveCard(cardId) {
    return MR.storage.updateState((state) => {
      state.selectedCardId = cardId;
      state.pendingRecharge.cardId = cardId;
    });
  }

  function addCard(params) {
    const { MAX_CARDS, TARIFF_CATALOG } = MR.constants;
    const { normalizeCardNumber, getLimaTimestamp } = MR.formatters;
    const state = MR.storage.getState();

    if (state.cards.length >= MAX_CARDS) {
      return { ok: false, error: `Ya tienes el máximo de ${MAX_CARDS} tarjetas vinculadas.` };
    }

    const parsed = normalizeCardNumber(params.rawNumber, { stripNonDigits: true });
    if (!parsed.valid) {
      return { ok: false, error: 'Ingresa un número de tarjeta válido (mínimo 6 dígitos).' };
    }

    if (state.cards.some((c) => c.number === parsed.normalized)) {
      return { ok: false, error: 'Esta tarjeta ya se encuentra vinculada.' };
    }

    const alias = String(params.alias || '').trim();
    if (!alias) {
      return { ok: false, error: 'Ingresa un alias para la tarjeta.' };
    }

    const tariff = TARIFF_CATALOG[params.tariffKey] || TARIFF_CATALOG.regular;
    const newCard = {
      id: 'card-' + Date.now(),
      alias,
      number: parsed.normalized,
      balance: 8.00,
      tariffType: tariff.tariffType,
      tariffProfile: tariff.tariffProfile,
      tariffExpiry: tariff.tariffExpiry,
      updatedAt: getLimaTimestamp().full
    };

    state.cards.push(newCard);
    state.selectedCardId = newCard.id;
    state.pendingRecharge.cardId = newCard.id;
    MR.storage.saveState(state);

    return { ok: true, card: newCard, state };
  }

  function updateCardAlias(cardId, newAlias) {
    const trimmed = String(newAlias || '').trim();
    if (!trimmed) return { ok: false, error: 'Ingresa un alias válido.' };

    const state = MR.storage.getState();
    const target = state.cards.find((c) => c.id === cardId);
    if (!target) return { ok: false, error: 'Tarjeta no encontrada.' };

    target.alias = trimmed;
    state.transactions.forEach((tx) => {
      if (tx.cardNumber === target.number) tx.alias = trimmed;
    });
    MR.storage.saveState(state);

    return { ok: true, card: target, state };
  }

  function unlinkCard(cardId) {
    const state = MR.storage.getState();
    if (state.cards.length <= 1) {
      return { ok: false, error: 'Debes mantener al menos una tarjeta vinculada.' };
    }

    state.cards = state.cards.filter((c) => c.id !== cardId);
    const fallbackId = state.cards[0].id;
    if (state.selectedCardId === cardId) state.selectedCardId = fallbackId;
    if (state.pendingRecharge.cardId === cardId) state.pendingRecharge.cardId = fallbackId;
    if (state.alerts.cardId === cardId) state.alerts.cardId = fallbackId;
    if (state.autoDebit.cardId === cardId) state.autoDebit.cardId = fallbackId;

    MR.storage.saveState(state);
    return { ok: true, state };
  }

  MR.domain.cards = {
    getSelectedCard,
    findCardByIdOrSelected,
    findCardByNumber,
    buildPublicCardFallback,
    selectActiveCard,
    addCard,
    updateCardAlias,
    unlinkCard
  };
})(window);
