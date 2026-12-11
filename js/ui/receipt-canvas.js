// =========================================================
// MetroRecarga - UI: Exportación de comprobante en imagen PNG
// =========================================================
(function (global) {
  const MR = (global.MetroRecarga = global.MetroRecarga || {});
  MR.ui = MR.ui || {};

  function downloadReceiptImage(tx) {
    const { formatMoney, maskCard, formatIsoDate } = MR.formatters;
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 640, 760);
    ctx.fillStyle = '#0B1F3A';
    ctx.fillRect(0, 0, 640, 128);
    ctx.fillStyle = '#F5B800';
    ctx.fillRect(0, 120, 640, 8);

    ctx.fillStyle = '#F5B800';
    ctx.font = 'bold 20px Arial';
    ctx.fillText('LÍNEA 2 · METRO DE LIMA', 40, 52);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 28px Arial';
    ctx.fillText('Comprobante Digital de Recarga', 40, 92);

    ctx.fillStyle = '#F4F6FA';
    ctx.fillRect(40, 160, 560, 120);
    ctx.strokeStyle = '#D8E0EC';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 160, 560, 120);

    ctx.fillStyle = '#0B7A43';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('RECARGA COMPLETADA', 220, 194);
    ctx.fillStyle = '#0B1F3A';
    ctx.font = 'bold 46px Arial';
    ctx.fillText(formatMoney(tx.amount), 220, 248);

    const formattedDate = formatIsoDate(tx.date);
    const rows = [
      ['Código único:', tx.code],
      ['Fecha y hora:', `${formattedDate} · ${tx.time}`],
      ['Tarjeta:', `${tx.alias || 'Tarjeta Línea 2'} (${maskCard(tx.cardNumber)})`],
      ['Método de pago:', tx.method],
      ['Saldo anterior:', formatMoney(tx.prevBalance ?? 0)],
      ['Saldo después de recargar:', formatMoney(tx.newBalance ?? tx.amount)],
      ['Enviado a correo:', tx.email || 'andrea@correo.com']
    ];

    let y = 335;
    rows.forEach(([k, v]) => {
      ctx.fillStyle = '#4B5563';
      ctx.font = '18px Arial';
      ctx.fillText(k, 48, y);
      ctx.fillStyle = '#111827';
      ctx.font = 'bold 18px Arial';
      ctx.fillText(String(v), 285, y);
      ctx.strokeStyle = '#E5E7EB';
      ctx.beginPath();
      ctx.moveTo(48, y + 14);
      ctx.lineTo(592, y + 14);
      ctx.stroke();
      y += 48;
    });

    ctx.fillStyle = '#6B7280';
    ctx.font = '14px Arial';
    ctx.fillText('MetroRecarga · Línea 2 del Metro de Lima y Callao.', 48, 720);

    const link = document.createElement('a');
    link.download = `Comprobante-${tx.code}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    MR.ui.showToast(`Comprobante ${tx.code}.png descargado.`);
  }

  MR.ui.downloadReceiptImage = downloadReceiptImage;
})(window);
