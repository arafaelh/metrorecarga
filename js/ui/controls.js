// =========================================================
// MetroRecarga - UI: Controles interactivos reutilizables
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.ui = MR.ui || {};

  function bindAmountSelector(options) {
    const opts = options || {};
    const root = opts.container || document;
    const inputEl = opts.inputEl;
    const buttons = Array.from(root.querySelectorAll(opts.buttonSelector || '.amount-btn'));
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};

    if (!inputEl) return;

    function clearSelectedButtons() {
      buttons.forEach((b) => b.classList.remove('selected'));
    }

    function syncInitialButton() {
      const currentVal = parseFloat(inputEl.value);
      clearSelectedButtons();
      if (!Number.isFinite(currentVal)) return;
      const match = buttons.find((b) => Number(b.dataset.amt) === currentVal);
      if (match) match.classList.add('selected');
    }

    function notify() {
      const val = Math.max(0, parseFloat(inputEl.value) || 0);
      onChange(val);
    }

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        clearSelectedButtons();
        btn.classList.add('selected');
        inputEl.value = Number(btn.dataset.amt).toFixed(2);
        notify();
      });
    });

    inputEl.addEventListener('input', () => {
      syncInitialButton();
      notify();
    });

    syncInitialButton();
    notify();
  }

  function bindRadioOptionRows(options) {
    const opts = options || {};
    const baseScope = opts.container || document;
    const initialRadios = Array.from(baseScope.querySelectorAll(`input[type="radio"][name="${opts.radioName}"]`));
    if (!initialRadios.length) {
      return { sync: function () {} };
    }

    // Acota el grupo estrictamente al contenedor padre del grupo de radios
    const firstRow = initialRadios[0].closest('.option-row');
    const groupContainer = opts.container || (firstRow && firstRow.parentElement) || baseScope;
    const radios = Array.from(groupContainer.querySelectorAll(`input[type="radio"][name="${opts.radioName}"]`));
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : null;

    function sync(selectedValue) {
      radios.forEach((r) => {
        if (selectedValue !== undefined) {
          r.checked = r.value === selectedValue;
        }
        const row = r.closest('.option-row');
        if (row && groupContainer.contains(row)) {
          row.classList.toggle('selected', r.checked);
        }
      });
      if (onChange) {
        const checked = radios.find((r) => r.checked);
        if (checked) onChange(checked.value);
      }
    }

    radios.forEach((r) => {
      r.addEventListener('change', () => sync());
    });

    sync(opts.initialValue);
    return { sync };
  }

  function populateCardSelect(selectEl, cards, selectedCardId) {
    if (!selectEl) return;
    const { maskCard, formatMoney } = MR.formatters;
    selectEl.innerHTML = '';
    cards.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.id;
      opt.textContent = `${c.alias} · ${maskCard(c.number)} (${formatMoney(c.balance)})`;
      if (c.id === selectedCardId) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  MR.ui.bindAmountSelector = bindAmountSelector;
  MR.ui.bindRadioOptionRows = bindRadioOptionRows;
  MR.ui.populateCardSelect = populateCardSelect;
})(window);
