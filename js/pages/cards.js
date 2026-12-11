// =========================================================
// MetroRecarga - Páginas: Gestión de tarjetas familiares
// Cubre: mis-tarjetas.html, selector-familiar.html, agregar-tarjeta.html, editar-alias.html
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function initDashboardPage() {
    const { MAX_CARDS } = MR.constants;
    const { formatMoney, maskCard, escapeHtml } = MR.formatters;
    const { getSelectedCard, selectActiveCard } = MR.domain.cards;

    const listEl = document.getElementById('other-cards-list');
    const dotsEl = document.getElementById('cards-carousel-dots');
    const prevBtn = document.getElementById('btn-carousel-prev');
    const nextBtn = document.getElementById('btn-carousel-next');

    let currentIndex = 0;
    let isProgrammaticScroll = false;
    let programmaticTimer = null;
    let scrollSettleTimer = null;

    function syncNavButtons(totalCards) {
      if (prevBtn) {
        const atStart = currentIndex <= 0;
        prevBtn.disabled = atStart;
        prevBtn.setAttribute('aria-disabled', String(atStart));
      }
      if (nextBtn) {
        const atEnd = currentIndex >= totalCards - 1;
        nextBtn.disabled = atEnd;
        nextBtn.setAttribute('aria-disabled', String(atEnd));
      }
    }

    function syncActiveCardUI(state) {
      const active = getSelectedCard(state);
      if (!active) return;

      const foundIdx = state.cards.findIndex((c) => c.id === active.id);
      currentIndex = foundIdx >= 0 ? foundIdx : 0;

      document.getElementById('greeting').textContent = `Hola, ${state.user.name}. Prepara tu próximo viaje.`;
      document.getElementById('active-pill-label').textContent = `${active.alias} · ${maskCard(active.number)}`;
      document.getElementById('main-balance').textContent = formatMoney(active.balance);
      document.getElementById('main-updated').textContent = active.updatedAt;
      document.getElementById('cards-counter').textContent = `${state.cards.length} de ${MAX_CARDS} tarjetas vinculadas`;

      const addBtn = document.getElementById('btn-add-card');
      if (addBtn) {
        addBtn.classList.toggle('hidden', state.cards.length >= MAX_CARDS);
      }

      if (listEl) {
        listEl.querySelectorAll('.card-slide').forEach((slide, idx) => {
          const isAct = idx === currentIndex;
          slide.classList.toggle('selected', isAct);
          slide.setAttribute('aria-selected', String(isAct));
          const badge = slide.querySelector('.badge');
          if (badge) {
            badge.className = `badge ${isAct ? 'badge-success' : 'badge-navy'}`;
            badge.textContent = isAct ? 'Activa' : 'Elegir';
          }
        });
      }

      if (dotsEl) {
        dotsEl.querySelectorAll('.carousel-dot').forEach((dot, idx) => {
          const isAct = idx === currentIndex;
          dot.classList.toggle('active', isAct);
          dot.setAttribute('aria-pressed', String(isAct));
        });
      }

      syncNavButtons(state.cards.length);
    }

    function getSlideOffsetLeft(slide) {
      if (!listEl || !slide) return 0;
      return slide.offsetParent === listEl
        ? slide.offsetLeft
        : slide.offsetLeft - listEl.offsetLeft;
    }

    function scrollToIndex(index, smooth) {
      if (!listEl) return;
      const slides = listEl.querySelectorAll('.card-slide');
      const targetItem = slides[index];
      if (!targetItem) return;

      const targetLeft = Math.max(0, getSlideOffsetLeft(targetItem));
      isProgrammaticScroll = true;
      clearTimeout(programmaticTimer);
      listEl.scrollTo({
        left: targetLeft,
        behavior: smooth ? 'smooth' : 'auto'
      });
      programmaticTimer = setTimeout(() => {
        isProgrammaticScroll = false;
      }, smooth ? 420 : 60);
    }

    function goToIndex(index, smooth) {
      const state = MR.storage.getState();
      if (!state.cards.length) return;
      const clamped = Math.max(0, Math.min(state.cards.length - 1, index));
      currentIndex = clamped;
      const updatedState = selectActiveCard(state.cards[clamped].id);
      syncActiveCardUI(updatedState);
      scrollToIndex(clamped, smooth);
    }

    function stepCard(delta) {
      const state = MR.storage.getState();
      if (!state.cards.length) return;
      const nextIdx = Math.max(0, Math.min(state.cards.length - 1, currentIndex + delta));
      if (nextIdx === currentIndex) {
        syncNavButtons(state.cards.length);
        return;
      }
      goToIndex(nextIdx, true);
    }

    function detectCenteredSlide() {
      if (!listEl || isProgrammaticScroll) return;
      const slides = Array.from(listEl.querySelectorAll('.card-slide'));
      if (!slides.length) return;

      const maxScroll = Math.max(0, listEl.scrollWidth - listEl.clientWidth);
      let closestIdx = 0;

      if (listEl.scrollLeft <= 4) {
        closestIdx = 0;
      } else if (maxScroll > 0 && listEl.scrollLeft >= maxScroll - 4) {
        closestIdx = slides.length - 1;
      } else {
        const viewportCenter = listEl.scrollLeft + listEl.clientWidth / 2;
        let closestDist = Infinity;

        slides.forEach((slide, idx) => {
          const slideLeft = getSlideOffsetLeft(slide);
          const slideCenter = slideLeft + slide.clientWidth / 2;
          const dist = Math.abs(slideCenter - viewportCenter);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = idx;
          }
        });
      }

      const targetId = slides[closestIdx].dataset.cardId;
      const current = MR.storage.getState();
      currentIndex = closestIdx;
      if (targetId && targetId !== current.selectedCardId) {
        const updatedState = selectActiveCard(targetId);
        syncActiveCardUI(updatedState);
      } else {
        syncNavButtons(current.cards.length);
      }
    }

    function buildCarousel() {
      const state = MR.storage.getState();
      const active = getSelectedCard(state);
      if (!listEl || !active) return;

      listEl.innerHTML = '';
      if (dotsEl) dotsEl.innerHTML = '';

      state.cards.forEach((card, idx) => {
        const isAct = card.id === active.id;
        if (isAct) currentIndex = idx;

        const slide = document.createElement('div');
        slide.className = 'option-row card-slide' + (isAct ? ' selected' : '');
        slide.dataset.cardId = card.id;
        slide.setAttribute('role', 'option');
        slide.setAttribute('aria-selected', String(isAct));
        slide.innerHTML = `
          <div>
            <strong>${escapeHtml(card.alias)} · ${maskCard(card.number)}</strong>
            <div class="muted text-sm">Saldo: ${formatMoney(card.balance)} · ${escapeHtml(card.tariffProfile)}</div>
          </div>
          <span class="badge ${isAct ? 'badge-success' : 'badge-navy'}">${isAct ? 'Activa' : 'Elegir'}</span>
        `;
        slide.addEventListener('click', () => goToIndex(idx, true));
        listEl.appendChild(slide);

        if (dotsEl) {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot' + (isAct ? ' active' : '');
          dot.dataset.cardId = card.id;
          dot.setAttribute('aria-label', `Seleccionar ${card.alias}`);
          dot.setAttribute('aria-pressed', String(isAct));
          dot.addEventListener('click', () => goToIndex(idx, true));
          dotsEl.appendChild(dot);
        }
      });

      syncActiveCardUI(state);
      scrollToIndex(currentIndex, false);
    }

    if (listEl) {
      listEl.addEventListener('scroll', () => {
        if (isProgrammaticScroll) return;
        clearTimeout(scrollSettleTimer);
        scrollSettleTimer = setTimeout(detectCenteredSlide, 120);
      }, { passive: true });

      listEl.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepCard(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepCard(-1);
        }
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => stepCard(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepCard(1));

    buildCarousel();
  }

  function initFamilySelectorPage() {
    const { MAX_CARDS } = MR.constants;
    const { formatMoney, maskCard, escapeHtml } = MR.formatters;
    const { getSelectedCard, selectActiveCard } = MR.domain.cards;
    const params = new URLSearchParams(global.location.search);
    const returnTo = params.get('from') === 'recarga' ? 'recarga-monto.html' : 'mis-tarjetas.html';

    const closeBtn = document.getElementById('btn-close-selector');
    if (closeBtn) {
      closeBtn.href = returnTo;
      if (params.get('from') === 'recarga') {
        closeBtn.textContent = 'Volver a recarga';
      }
    }

    if (params.get('added')) {
      const banner = document.getElementById('added-banner');
      if (banner) {
        banner.textContent = `Se agregó "${params.get('added')}" a tu cuenta familiar.`;
        banner.classList.remove('hidden');
      }
    }

    function renderSelector() {
      const state = MR.storage.getState();
      const selected = getSelectedCard(state);
      if (!selected) return;
      document.getElementById('selector-count').textContent = `${state.cards.length} de ${MAX_CARDS} tarjetas vinculadas`;

      const addBtn = document.getElementById('selector-add-btn');
      if (addBtn) {
        addBtn.classList.toggle('hidden', state.cards.length >= MAX_CARDS);
      }

      document.getElementById('btn-continue-card').textContent = `Continuar con ${selected.alias}`;

      const list = document.getElementById('family-list');
      list.innerHTML = '';
      state.cards.forEach((card) => {
        const isSel = card.id === selected.id;
        const row = document.createElement('div');
        row.className = 'option-row' + (isSel ? ' selected' : '');
        row.innerHTML = `
          <label class="option-radio-label">
            <input type="radio" name="famCard" value="${escapeHtml(card.id)}" ${isSel ? 'checked' : ''}>
            <div>
              <strong>${escapeHtml(card.alias)} · ${maskCard(card.number)}</strong>
              <div class="muted text-sm">Saldo: ${formatMoney(card.balance)} · ${escapeHtml(card.tariffProfile)}</div>
            </div>
          </label>
          <a href="editar-alias.html?id=${encodeURIComponent(card.id)}" class="font-bold text-sm link-underline">Editar alias</a>
        `;
        row.querySelector('input').addEventListener('change', () => {
          selectActiveCard(card.id);
          renderSelector();
        });
        list.appendChild(row);
      });
    }

    document.getElementById('btn-continue-card').addEventListener('click', () => {
      global.location.href = returnTo;
    });

    document.getElementById('btn-view-detail').addEventListener('click', () => {
      global.location.href = 'detalle-tarjeta.html';
    });

    renderSelector();
  }

  function initAddCardPage() {
    const form = document.getElementById('add-card-form');
    if (!form) return;

    const params = new URLSearchParams(global.location.search);
    const cancelBtn = document.getElementById('btn-cancel-add');
    if (cancelBtn && params.get('from') === 'selector') {
      cancelBtn.href = 'selector-familiar.html';
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = MR.domain.cards.addCard({
        rawNumber: document.getElementById('card-num').value,
        alias: document.getElementById('card-alias').value,
        tariffKey: document.getElementById('card-tariff').value
      });

      if (!res.ok) {
        MR.ui.showToast(res.error);
        return;
      }

      global.location.href = 'selector-familiar.html?added=' + encodeURIComponent(res.card.alias);
    });
  }

  function initEditAliasPage() {
    const { formatMoney, maskCard } = MR.formatters;
    const { findCardByIdOrSelected, updateCardAlias, unlinkCard } = MR.domain.cards;
    const params = new URLSearchParams(global.location.search);
    const state = MR.storage.getState();
    const card = findCardByIdOrSelected(state, params.get('id'));
    if (!card) return;
    const aliasInput = document.getElementById('alias-input');

    document.getElementById('edit-card-ending').textContent = `Tarjeta terminada en ${card.number.slice(-4)}`;
    aliasInput.value = card.alias;
    document.getElementById('alias-preview-bal').textContent = `Saldo: ${formatMoney(card.balance)}`;

    function updatePreview() {
      const val = aliasInput.value.trim() || card.alias;
      document.getElementById('alias-preview').textContent = `${val} · ${maskCard(card.number)}`;
    }

    aliasInput.addEventListener('input', updatePreview);
    updatePreview();

    document.getElementById('edit-alias-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = updateCardAlias(card.id, aliasInput.value);
      if (!res.ok) {
        MR.ui.showToast(res.error);
        aliasInput.focus();
        return;
      }
      global.location.href = 'selector-familiar.html';
    });

    document.getElementById('btn-unlink').addEventListener('click', () => {
      const current = MR.storage.getState();
      if (current.cards.length <= 1) {
        MR.ui.showToast('Debes mantener al menos una tarjeta vinculada.');
        return;
      }
      if (global.confirm(`¿Desvincular "${card.alias}"? Esto no modifica el saldo de la tarjeta física.`)) {
        const res = unlinkCard(card.id);
        if (!res.ok) {
          MR.ui.showToast(res.error);
          return;
        }
        global.location.href = 'selector-familiar.html';
      }
    });
  }

  MR.pages.cards = {
    initDashboardPage,
    initFamilySelectorPage,
    initAddCardPage,
    initEditAliasPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'dashboard') initDashboardPage();
    if (page === 'family-selector') initFamilySelectorPage();
    if (page === 'add-card') initAddCardPage();
    if (page === 'edit-alias') initEditAliasPage();
  });
})(window);
