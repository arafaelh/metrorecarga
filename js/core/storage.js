// =========================================================
// MetroRecarga - Persistencia en localStorage
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  const { STORAGE_KEY, DEFAULT_STATE } = MR.constants;

  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function mergeWithDefaults(parsed) {
    const base = cloneDefaultState();
    if (!parsed || typeof parsed !== 'object') return base;

    return {
      ...base,
      ...parsed,
      user: { ...base.user, ...(parsed.user || {}) },
      accessibility: { ...base.accessibility, ...(parsed.accessibility || {}) },
      pendingRecharge: { ...base.pendingRecharge, ...(parsed.pendingRecharge || {}) },
      guestFlow: { ...base.guestFlow, ...(parsed.guestFlow || {}) },
      historyFilter: { ...base.historyFilter, ...(parsed.historyFilter || {}) },
      alerts: { ...base.alerts, ...(parsed.alerts || {}) },
      autoDebit: { ...base.autoDebit, ...(parsed.autoDebit || {}) },
      cards: Array.isArray(parsed.cards) ? parsed.cards : base.cards,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : base.transactions
    };
  }

  function getState() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const initial = cloneDefaultState();
        saveState(initial);
        return initial;
      }
      return mergeWithDefaults(JSON.parse(raw));
    } catch (e) {
      return cloneDefaultState();
    }
  }

  function saveState(state) {
    global.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function updateState(updater) {
    const state = getState();
    updater(state);
    saveState(state);
    return state;
  }

  MR.storage = {
    cloneDefaultState,
    getState,
    saveState,
    updateState
  };
})(window);
