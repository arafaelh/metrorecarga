// =========================================================
// MetroRecarga - Páginas: Consulta de saldo y Detalle de tarjeta (HU01, HU06)
// Cubre: consultar-saldo.html (balance-lookup), detalle-tarjeta.html (card-detail)
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function initBalanceLookupPage() {
    const form = document.getElementById('lookup-form');
    const loadingEl = document.getElementById('lookup-loading');
    if (!form) return;

    global.addEventListener('pageshow', () => {
      if (loadingEl) loadingEl.classList.add('hidden');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = document.getElementById('lookup-code').value;
      const parsed = MR.formatters.normalizeCardNumber(raw);
      if (!parsed.valid) {
        MR.ui.showToast('Solo se aceptan dígitos (entre 6 y 12 números).');
        return;
      }
      if (loadingEl) loadingEl.classList.remove('hidden');
      setTimeout(() => {
        global.location.href = `detalle-tarjeta.html?code=${encodeURIComponent(parsed.normalized)}&public=1`;
      }, 350);
    });
  }

  function initCardDetailPage() {
    const { formatMoney, maskCard, getLimaTimestamp } = MR.formatters;
    const { getSelectedCard, findCardByNumber, buildPublicCardFallback, selectActiveCard } = MR.domain.cards;
    const params = new URLSearchParams(global.location.search);
    const isPublic = params.get('public') === '1';
    const queriedCode = params.get('code');

    const refreshBtn = document.getElementById('btn-refresh');
    const balanceBox = document.querySelector('.balance-box');
    let isRefreshing = false;

    function resolveCard(state) {
      const matched = queriedCode ? findCardByNumber(state, queriedCode) : getSelectedCard(state);
      return {
        linked: Boolean(matched),
        card: matched || buildPublicCardFallback(queriedCode)
      };
    }

    function renderDetail() {
      const state = MR.storage.getState();
      const { linked, card } = resolveCard(state);

      document.getElementById('dt-title').textContent = `${card.alias} · ${maskCard(card.number)}`;
      document.getElementById('dt-balance').textContent = formatMoney(card.balance);
      document.getElementById('dt-updated').textContent = card.updatedAt || getLimaTimestamp().full;

      // Tarifa preferencial vigente (Medio Pasaje / Pase Libre CONADIS / Tarifa General - HU06)
      document.getElementById('dt-tariff-type').textContent = card.tariffType;
      document.getElementById('dt-tariff-profile').textContent = card.tariffProfile;
      document.getElementById('dt-tariff-expiry').textContent = card.tariffExpiry;

      if (isPublic) {
        document.getElementById('dt-eyebrow').textContent = 'Saldo consultado';
        document.getElementById('logged-options').classList.add('hidden');
        const backBtn = document.getElementById('btn-dt-back');
        backBtn.textContent = 'Consultar otra tarjeta';
        backBtn.href = 'consultar-saldo.html';

        const brandLink = document.querySelector('.site-header .brand');
        if (brandLink) brandLink.href = 'index.html';
        const navLinks = document.getElementById('nav-links');
        if (navLinks) {
          navLinks.innerHTML = `
            <li><a href="index.html">Iniciar sesión</a></li>
            <li><a href="consultar-saldo.html" class="active">Consultar saldo</a></li>
            <li><a href="invitado-datos.html">Recarga rápida</a></li>
          `;
        }
      }

      const rechargeBtn = document.getElementById('btn-dt-recharge');
      rechargeBtn.onclick = () => {
        if (linked && !isPublic) {
          selectActiveCard(card.id);
          global.location.href = 'recarga-monto.html';
        } else {
          MR.storage.updateState((st) => {
            st.guestFlow.cardNumber = card.number;
          });
          global.location.href = 'invitado-datos.html';
        }
      };
    }

    function triggerRefreshBalance() {
      if (isRefreshing || !refreshBtn) return;
      isRefreshing = true;

      refreshBtn.disabled = true;
      refreshBtn.classList.add('is-loading');
      refreshBtn.setAttribute('aria-busy', 'true');
      refreshBtn.textContent = 'Actualizando saldo...';
      if (balanceBox) balanceBox.classList.add('is-refreshing');

      // Estado de carga breve (< 1s) manteniendo visible la etiqueta de tarifa preferencial vigente
      setTimeout(() => {
        const freshTimestamp = getLimaTimestamp().full;
        const state = MR.storage.getState();
        const { linked, card } = resolveCard(state);

        if (linked) {
          card.updatedAt = freshTimestamp;
          MR.storage.saveState(state);
        }

        renderDetail();
        document.getElementById('dt-updated').textContent = freshTimestamp;

        if (balanceBox) balanceBox.classList.remove('is-refreshing');
        refreshBtn.disabled = false;
        refreshBtn.classList.remove('is-loading');
        refreshBtn.setAttribute('aria-busy', 'false');
        refreshBtn.textContent = 'Actualizar saldo';
        isRefreshing = false;

        MR.ui.showToast('Saldo actualizado al instante.');
      }, 450);
    }

    if (refreshBtn) {
      refreshBtn.addEventListener('click', triggerRefreshBalance);
    }

    // Gesto táctil de arrastre hacia abajo sobre la caja de saldo para actualizar
    if (balanceBox) {
      let touchStartY = 0;
      balanceBox.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) touchStartY = e.touches[0].clientY;
      }, { passive: true });
      balanceBox.addEventListener('touchend', (e) => {
        if (e.changedTouches.length === 1) {
          const deltaY = e.changedTouches[0].clientY - touchStartY;
          if (deltaY > 50) triggerRefreshBalance();
        }
      }, { passive: true });
    }

    renderDetail();
  }

  MR.pages.balance = {
    initBalanceLookupPage,
    initCardDetailPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'balance-lookup') initBalanceLookupPage();
    if (page === 'card-detail') initCardDetailPage();
  });
})(window);
