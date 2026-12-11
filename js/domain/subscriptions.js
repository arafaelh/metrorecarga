// =========================================================
// MetroRecarga - Dominio: Alertas de saldo y débito automático
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.domain = MR.domain || {};

  function saveAlertsConfig(config) {
    return MR.storage.updateState((state) => {
      state.alerts.cardId = config.cardId;
      state.alerts.enabled = Boolean(config.enabled);
      state.alerts.threshold = parseFloat(config.threshold) || 5.00;
      state.alerts.email = String(config.email || '').trim();
      state.alerts.emailChannel = Boolean(config.emailChannel);
      state.alerts.pushChannel = Boolean(config.pushChannel);
    });
  }

  function saveAutoDebitConfig(config) {
    return MR.storage.updateState((state) => {
      state.autoDebit.cardId = config.cardId;
      state.autoDebit.threshold = parseFloat(config.threshold) || 5.00;
      state.autoDebit.amount = parseFloat(config.amount) || 20.00;
      state.autoDebit.monthlyCap = parseFloat(config.monthlyCap) || 100.00;
      state.autoDebit.status = config.status || 'activa';
    });
  }

  function setAutoDebitStatus(status) {
    return MR.storage.updateState((state) => {
      state.autoDebit.status = status;
    });
  }

  MR.domain.subscriptions = {
    saveAlertsConfig,
    saveAutoDebitConfig,
    setAutoDebitStatus
  };
})(window);
