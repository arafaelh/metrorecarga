// =========================================================
// MetroRecarga - Páginas: Historial, filtros y comprobante digital (HU07, HU08)
// Cubre: historial.html, filtrar-recargas.html, comprobante.html
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function initHistoryPage() {
    const { formatMoney, formatIsoDate, escapeHtml } = MR.formatters;
    const state = MR.storage.getState();
    const f = state.historyFilter || { from: '', to: '', alias: 'all', order: 'desc' };

    const fromTxt = f.from ? formatIsoDate(f.from) : 'Inicio';
    const toTxt = f.to ? formatIsoDate(f.to) : 'Hoy';
    document.getElementById('hist-range').textContent = `${fromTxt} — ${toTxt}`;

    const aliasTxt = f.alias === 'all' ? 'Todas las tarjetas' : f.alias;
    const orderTxt = f.order === 'asc' ? 'Más antiguas primero' : 'Más recientes primero';
    document.getElementById('hist-meta').textContent = `${aliasTxt} · ${orderTxt}`;

    const list = MR.domain.transactions.getFilteredTransactions(state, f);
    document.getElementById('hist-count').textContent = `${list.length} operación(es) encontrada(s)`;

    const container = document.getElementById('hist-list');
    container.innerHTML = '';

    if (list.length === 0) {
      container.innerHTML = '<div class="card muted text-center">No se encontraron operaciones con los filtros seleccionados.</div>';
      return;
    }

    list.forEach((tx) => {
      const card = document.createElement('article');
      card.className = 'card';
      card.innerHTML = `
        <div class="muted text-xs">${formatIsoDate(tx.date)} · ${escapeHtml(tx.time)}</div>
        <div class="flex-between my-xs">
          <strong class="text-lg">${escapeHtml(tx.alias)} — ${formatMoney(tx.amount)}</strong>
          <span class="badge badge-success">${escapeHtml(tx.status)}</span>
        </div>
        <div class="muted text-sm">Método: ${escapeHtml(tx.method)}</div>
        <div class="muted text-sm mb-md">Código: ${escapeHtml(tx.code)}</div>
        <a href="comprobante.html?code=${encodeURIComponent(tx.code)}" class="btn btn-outline btn-block">Ver comprobante</a>
      `;
      container.appendChild(card);
    });
  }

  function initHistoryFilterPage() {
    const state = MR.storage.getState();
    const f = state.historyFilter || { from: '', to: '', alias: 'all', order: 'desc' };

    document.getElementById('f-from').value = f.from || '';
    document.getElementById('f-to').value = f.to || '';

    const sel = document.getElementById('f-alias');
    const aliases = [...new Set([...state.cards.map((c) => c.alias), ...state.transactions.map((t) => t.alias)])];
    aliases.forEach((a) => {
      const opt = document.createElement('option');
      opt.value = a;
      opt.textContent = a;
      if (a === f.alias) opt.selected = true;
      sel.appendChild(opt);
    });

    const orderGroup = document.getElementById('filter-order-group') || document.getElementById('filter-page-form');
    MR.ui.bindRadioOptionRows({
      radioName: 'fOrder',
      container: orderGroup,
      initialValue: f.order || 'desc'
    });

    document.getElementById('filter-page-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fromVal = document.getElementById('f-from').value;
      const toVal = document.getElementById('f-to').value;
      if (fromVal && toVal && fromVal > toVal) {
        MR.ui.showToast('La fecha "Desde" no puede ser posterior a "Hasta".');
        return;
      }
      const checkedOrder = orderGroup.querySelector('input[name="fOrder"]:checked');
      MR.domain.transactions.saveHistoryFilter({
        from: fromVal,
        to: toVal,
        alias: document.getElementById('f-alias').value,
        order: checkedOrder ? checkedOrder.value : 'desc'
      });
      global.location.href = 'historial.html';
    });

    document.getElementById('btn-clear-filters').addEventListener('click', () => {
      MR.domain.transactions.resetHistoryFilter();
      global.location.href = 'historial.html';
    });
  }

  function initReceiptPage() {
    const { formatMoney, maskCard, formatIsoDate } = MR.formatters;
    const params = new URLSearchParams(global.location.search);
    const state = MR.storage.getState();
    const tx = MR.domain.transactions.findTransaction(state, params.get('code'));
    if (!tx) return;

    document.getElementById('cp-amount').textContent = formatMoney(tx.amount);
    document.getElementById('cp-code').textContent = tx.code;
    document.getElementById('cp-datetime').textContent = `${formatIsoDate(tx.date)} · ${tx.time}`;
    document.getElementById('cp-card').textContent = `${tx.alias} · ${maskCard(tx.cardNumber)}`;
    document.getElementById('cp-method').textContent = tx.method;
    document.getElementById('cp-prev').textContent = formatMoney(tx.prevBalance);
    document.getElementById('cp-new').textContent = formatMoney(tx.newBalance);
    document.getElementById('cp-email').textContent = tx.email;

    const imgBtn = document.getElementById('btn-cp-img');
    if (imgBtn && MR.ui.downloadReceiptImage) {
      imgBtn.addEventListener('click', () => MR.ui.downloadReceiptImage(tx));
    }

    const pdfBtn = document.getElementById('btn-cp-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => global.print());
    }
  }

  MR.pages.history = {
    initHistoryPage,
    initHistoryFilterPage,
    initReceiptPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'history') initHistoryPage();
    if (page === 'history-filter') initHistoryFilterPage();
    if (page === 'receipt') initReceiptPage();
  });
})(window);
