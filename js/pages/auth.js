// =========================================================
// MetroRecarga - Páginas: Autenticación y Mi cuenta
// Cubre: index.html (login), mi-cuenta.html (account)
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.pages = MR.pages || {};

  function showFormError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
  }

  function clearFormError(el) {
    if (!el) return;
    el.textContent = '';
    el.classList.add('hidden');
  }

  function initLoginPage() {
    const { isValidEmail } = MR.formatters;
    const state = MR.storage.getState();

    const form = document.getElementById('login-form');
    const emailInput = document.getElementById('login-email');
    const passInput = document.getElementById('login-pass');
    const loginError = document.getElementById('login-error');

    const forgotBtn = document.getElementById('btn-forgot-pass');
    const forgotModal = document.getElementById('forgot-modal');
    const forgotForm = document.getElementById('forgot-form');
    const forgotEmail = document.getElementById('forgot-email');
    const forgotError = document.getElementById('forgot-error');
    const forgotSuccessView = document.getElementById('forgot-success-view');
    const forgotSentEmail = document.getElementById('forgot-sent-email');
    const cancelForgotBtn = document.getElementById('btn-cancel-forgot');
    const doneForgotBtn = document.getElementById('btn-done-forgot');

    const openRegisterBtn = document.getElementById('btn-open-register');
    const registerModal = document.getElementById('register-modal');
    const registerForm = document.getElementById('register-form');
    const regName = document.getElementById('reg-name');
    const regEmail = document.getElementById('reg-email');
    const regPass = document.getElementById('reg-pass');
    const registerError = document.getElementById('register-error');
    const cancelRegisterBtn = document.getElementById('btn-cancel-register');

    if (emailInput && state.user && state.user.email) {
      emailInput.value = state.user.email;
    }

    function closeModal(modalEl) {
      if (modalEl) modalEl.classList.remove('open');
    }

    function openRegisterModal() {
      if (!registerModal) return;
      clearFormError(registerError);
      if (registerForm) registerForm.reset();
      registerModal.classList.add('open');
      if (regName) regName.focus();
    }

    function openForgotModal() {
      if (!forgotModal) return;
      clearFormError(forgotError);
      if (forgotForm) forgotForm.classList.remove('hidden');
      if (forgotSuccessView) forgotSuccessView.classList.add('hidden');
      if (forgotEmail) {
        const currentLoginEmail = emailInput ? emailInput.value.trim() : '';
        forgotEmail.value = isValidEmail(currentLoginEmail) ? currentLoginEmail : (state.user.email || '');
      }
      forgotModal.classList.add('open');
      if (forgotEmail) forgotEmail.focus();
    }

    if (openRegisterBtn) {
      openRegisterBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openRegisterModal();
      });
    }

    if (cancelRegisterBtn) {
      cancelRegisterBtn.addEventListener('click', () => closeModal(registerModal));
    }

    if (registerModal) {
      registerModal.addEventListener('click', (e) => {
        if (e.target === registerModal) closeModal(registerModal);
      });
    }

    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFormError(registerError);

        const name = regName ? regName.value.trim() : '';
        const email = regEmail ? regEmail.value.trim() : '';
        const password = regPass ? regPass.value.trim() : '';

        if (!name || name.length < 2) {
          showFormError(registerError, 'Ingresa tu nombre completo (al menos 2 caracteres).');
          if (regName) regName.focus();
          return;
        }
        if (!isValidEmail(email)) {
          showFormError(registerError, 'Ingresa un correo electrónico válido.');
          if (regEmail) regEmail.focus();
          return;
        }
        if (password.length < 6) {
          showFormError(registerError, 'La contraseña debe tener al menos 6 caracteres.');
          if (regPass) regPass.focus();
          return;
        }

        MR.storage.updateState((st) => {
          st.user.name = name;
          st.user.email = email;
          st.user.loggedIn = true;
          st.alerts.email = email;
        });

        closeModal(registerModal);
        MR.ui.showToast(`Cuenta creada. ¡Bienvenido(a), ${name}!`);
        setTimeout(() => {
          global.location.href = 'mis-tarjetas.html';
        }, 350);
      });
    }

    if (forgotBtn) {
      forgotBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openForgotModal();
      });
    }

    if (cancelForgotBtn) {
      cancelForgotBtn.addEventListener('click', () => closeModal(forgotModal));
    }

    if (doneForgotBtn) {
      doneForgotBtn.addEventListener('click', () => {
        closeModal(forgotModal);
        if (emailInput && forgotEmail && isValidEmail(forgotEmail.value.trim())) {
          emailInput.value = forgotEmail.value.trim();
        }
        if (passInput) passInput.focus();
      });
    }

    if (forgotModal) {
      forgotModal.addEventListener('click', (e) => {
        if (e.target === forgotModal) closeModal(forgotModal);
      });
    }

    if (forgotForm) {
      forgotForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFormError(forgotError);

        const email = forgotEmail ? forgotEmail.value.trim() : '';
        if (!isValidEmail(email)) {
          showFormError(forgotError, 'Ingresa un correo electrónico válido para enviar el enlace.');
          if (forgotEmail) forgotEmail.focus();
          return;
        }

        if (forgotSentEmail) forgotSentEmail.textContent = email;
        forgotForm.classList.add('hidden');
        if (forgotSuccessView) forgotSuccessView.classList.remove('hidden');
        MR.ui.showToast('Enlace de recuperación enviado a tu correo.');
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(registerModal);
        closeModal(forgotModal);
      }
    });

    if (form) {
      [emailInput, passInput].forEach((el) => {
        if (el) el.addEventListener('input', () => clearFormError(loginError));
      });

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        clearFormError(loginError);

        const email = emailInput ? emailInput.value.trim() : '';
        const password = passInput ? passInput.value.trim() : '';

        if (!isValidEmail(email)) {
          showFormError(loginError, 'Ingresa un correo electrónico válido (ej. nombre@correo.com).');
          MR.ui.showToast('Ingresa un correo electrónico válido.');
          if (emailInput) emailInput.focus();
          return;
        }

        if (!password) {
          showFormError(loginError, 'Ingresa tu contraseña para continuar.');
          MR.ui.showToast('La contraseña no puede estar vacía.');
          if (passInput) passInput.focus();
          return;
        }

        MR.storage.updateState((st) => {
          st.user.email = email;
          st.user.loggedIn = true;
        });
        global.location.href = 'mis-tarjetas.html';
      });
    }
  }

  function initAccountPage() {
    const state = MR.storage.getState();
    const userEl = document.getElementById('acc-user');
    if (userEl) {
      userEl.textContent = `${state.user.name} · ${state.user.email}`;
    }

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        MR.storage.updateState((st) => {
          st.user.loggedIn = false;
        });
      });
    }
  }

  MR.pages.auth = {
    initLoginPage,
    initAccountPage
  };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page === 'login') initLoginPage();
    if (page === 'account') initAccountPage();
  });
})(window);
