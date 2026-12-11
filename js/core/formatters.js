// =========================================================
// MetroRecarga - Formateadores y utilidades puras
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});

  function formatMoney(val) {
    return 'S/ ' + Number(val || 0).toFixed(2);
  }

  function maskCard(num) {
    const clean = String(num || '').replace(/\D/g, '');
    return '•••• ' + (clean.slice(-4) || '0000');
  }

  function normalizeCardNumber(raw, options) {
    const opts = options || {};
    const trimmed = String(raw || '').trim();
    const digits = opts.stripNonDigits ? trimmed.replace(/\D/g, '') : trimmed;
    const valid = /^\d{6,12}$/.test(digits);
    return {
      valid,
      raw: digits,
      normalized: valid ? digits.padStart(12, '0') : ''
    };
  }

  function formatIsoDate(isoDate) {
    const str = String(isoDate || '').trim();
    if (!str) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return str.split('-').reverse().join('/');
    }
    return str;
  }

  function getLimaTimestamp() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
    const timeStr = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
    const isoDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    return { dateStr, timeStr, isoDate, full: `${dateStr} · ${timeStr}` };
  }

  function generateTxCode(prefix) {
    const p = prefix || 'REC';
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `${p}-${rand}`;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim());
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  MR.formatters = {
    formatMoney,
    maskCard,
    normalizeCardNumber,
    formatIsoDate,
    getLimaTimestamp,
    generateTxCode,
    isValidEmail,
    escapeHtml
  };
})(window);
