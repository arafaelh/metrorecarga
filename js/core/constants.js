// =========================================================
// MetroRecarga - Constantes, catálogos y estado inicial
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});

  const STORAGE_KEY = 'metrorecarga_aligned_v1';
  const MAX_CARDS = 5;
  const DEFAULT_BANK_CARD = 'Débito · •••• 1048';

  const TARIFF_CATALOG = {
    regular: {
      tariffType: 'TARIFA GENERAL · ACTIVO',
      tariffProfile: 'Pasajero regular',
      tariffExpiry: 'Sin fecha de caducidad'
    },
    universitario: {
      tariffType: 'MEDIO PASAJE · ACTIVO',
      tariffProfile: 'Estudiante universitario',
      tariffExpiry: '31/03/2027'
    },
    conadis: {
      tariffType: 'PASE LIBRE · ACTIVO',
      tariffProfile: 'Carné CONADIS',
      tariffExpiry: '31/12/2027'
    },
    escolar: {
      tariffType: 'TARIFA ESCOLAR · ACTIVO',
      tariffProfile: 'Escolar registrado',
      tariffExpiry: '31/12/2026'
    }
  };

  const DEFAULT_STATE = {
    user: {
      name: 'Andrea',
      email: 'andrea@correo.com',
      loggedIn: false
    },
    accessibility: {
      highContrast: false,
      largeText: false
    },
    selectedCardId: 'card-1',
    lastCompletedTxCode: null,
    pendingRecharge: {
      cardId: 'card-1',
      amount: 25.00,
      method: 'Tarjeta bancaria',
      walletType: 'Yape'
    },
    guestFlow: {
      cardNumber: '000000004821',
      email: 'andrea@correo.com',
      amount: 25.00,
      method: 'Yape',
      lastTxCode: null
    },
    historyFilter: {
      from: '',
      to: '',
      alias: 'all',
      order: 'desc'
    },
    cards: [
      {
        id: 'card-1',
        alias: 'Mi tarjeta',
        number: '000000004821',
        balance: 12.50,
        tariffType: 'MEDIO PASAJE · ACTIVO',
        tariffProfile: 'Estudiante universitario',
        tariffExpiry: '31/03/2027',
        updatedAt: '10/12/2026 · 09:41'
      },
      {
        id: 'card-2',
        alias: 'Tarjeta de casa',
        number: '000000009036',
        balance: 5.00,
        tariffType: 'TARIFA GENERAL · ACTIVO',
        tariffProfile: 'Pasajero regular',
        tariffExpiry: 'Sin fecha de caducidad',
        updatedAt: '10/12/2026 · 09:41'
      },
      {
        id: 'card-3',
        alias: 'Mamá',
        number: '000000007742',
        balance: 8.00,
        tariffType: 'PASE LIBRE · ACTIVO',
        tariffProfile: 'Carné CONADIS',
        tariffExpiry: '31/12/2027',
        updatedAt: '10/12/2026 · 09:41'
      },
      {
        id: 'card-4',
        alias: 'Hijo',
        number: '000000006150',
        balance: 3.50,
        tariffType: 'TARIFA ESCOLAR · ACTIVO',
        tariffProfile: 'Escolar registrado',
        tariffExpiry: '31/12/2026',
        updatedAt: '10/12/2026 · 08:20'
      }
    ],
    transactions: [
      {
        code: 'REC-0004821',
        date: '2026-11-20',
        time: '09:41',
        alias: 'Mi tarjeta',
        cardNumber: '000000004821',
        amount: 25.00,
        prevBalance: 12.50,
        newBalance: 37.50,
        method: 'Débito · •••• 1048',
        status: 'Completada',
        email: 'andrea@correo.com'
      },
      {
        code: 'REC-0004790',
        date: '2026-11-19',
        time: '18:20',
        alias: 'Hijo',
        cardNumber: '000000006150',
        amount: 10.00,
        prevBalance: 3.50,
        newBalance: 13.50,
        method: 'Yape',
        status: 'Completada',
        email: 'andrea@correo.com'
      },
      {
        code: 'REC-0004755',
        date: '2026-11-18',
        time: '08:15',
        alias: 'Mamá',
        cardNumber: '000000007742',
        amount: 20.00,
        prevBalance: 8.00,
        newBalance: 28.00,
        method: 'Plin',
        status: 'Completada',
        email: 'andrea@correo.com'
      },
      {
        code: 'REC-0004680',
        date: '2026-11-10',
        time: '14:05',
        alias: 'Tarjeta de casa',
        cardNumber: '000000009036',
        amount: 15.00,
        prevBalance: 5.00,
        newBalance: 20.00,
        method: 'Yape',
        status: 'Completada',
        email: 'andrea@correo.com'
      },
      {
        code: 'REC-0004612',
        date: '2026-11-02',
        time: '07:50',
        alias: 'Mi tarjeta',
        cardNumber: '000000004821',
        amount: 20.00,
        prevBalance: 4.50,
        newBalance: 24.50,
        method: 'Débito · •••• 1048',
        status: 'Completada',
        email: 'andrea@correo.com'
      }
    ],
    alerts: {
      enabled: true,
      cardId: 'card-1',
      threshold: 5.00,
      emailChannel: true,
      pushChannel: true,
      email: 'andrea@correo.com'
    },
    autoDebit: {
      status: 'afiliar', // 'afiliar' | 'activa' | 'pausada' | 'cancelada'
      cardId: 'card-1',
      threshold: 5.00,
      amount: 20.00,
      monthlyCap: 100.00,
      monthlySpent: 40.00,
      bankCard: DEFAULT_BANK_CARD
    }
  };

  MR.constants = {
    STORAGE_KEY,
    MAX_CARDS,
    DEFAULT_BANK_CARD,
    TARIFF_CATALOG,
    DEFAULT_STATE
  };
})(window);
