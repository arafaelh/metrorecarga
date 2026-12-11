// =========================================================
// MetroRecarga - Inicializador global de la aplicación
// =========================================================
(function (global) {
  const MR = global.MetroRecarga;
  if (!MR || !MR.ui) return;

  document.addEventListener('DOMContentLoaded', () => {
    MR.ui.applyAccessibility();
    MR.ui.injectAccessibilityModal();
    MR.ui.initMobileNav();
  });
})(window);
