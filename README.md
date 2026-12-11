# MetroRecarga — Plataforma Web Responsive (Alineada a Wireframes y Wireflows)

Frontend multipágina desarrollado para el curso **Diseño y Tecnologías UX (1FIS0282)** — UPC, Grupo 6.
Cada pantalla y transición respeta 1 a 1 las 26 pantallas de `Wireframes.zip` y los 10 flujos de `Wireflows.zip`.

## Mapeo exacto: Wireframes / Wireflows → Archivos HTML
| Pantalla Wireframe | Archivo HTML | Historia de Usuario |
|---|---|---|
| 01 · Iniciar sesión | `index.html` | HU01, HU09, HU10 |
| 02 · Mis tarjetas | `mis-tarjetas.html` | HU01, HU05 |
| 03 · Agregar tarjeta | `agregar-tarjeta.html` | HU05 |
| 04 · Monto de recarga | `recarga-monto.html` | HU02 |
| 05 · Revisar y pagar | `recarga-pago.html` | HU02 |
| 06 · Recarga exitosa | `recarga-exitosa.html` | HU02, HU08 |
| 07 · Pago no completado | `pago-no-completado.html` | HU02 (flujo alternativo) |
| 08 · Consultar saldo | `consultar-saldo.html` | HU01 |
| 09 · Detalle y tarifa / 26 · Tarifa CONADIS | `detalle-tarjeta.html` | HU01, HU06 |
| 10 · Configurar alertas | `alertas.html` | HU03 |
| 11 · Aviso de saldo bajo | `aviso-saldo-bajo.html` | HU03 |
| 12 · Afiliar / 13 · Activa / 14 · Pausada / Cancelada | `recarga-automatica.html` | HU04 |
| 15 · Selector familiar | `selector-familiar.html` | HU05, HU06 |
| 16 · Editar alias | `editar-alias.html` | HU05 |
| 17 · Historial de recargas | `historial.html` | HU07 |
| 18 · Comprobante digital | `comprobante.html` | HU08 |
| 19 · Invitado 1 Datos | `invitado-datos.html` | HU10 |
| 20 · Invitado 2 Pago | `invitado-pago.html` | HU10, HU02 |
| 21 · Invitado 3 Resultado | `invitado-resultado.html` | HU10, HU08 |
| 22 · Alto contraste móvil + Preferencias de lectura | Modal `Aa Accesibilidad` (`js/app.js`, `css/styles.css`) | HU09 |
| 23 · Pasarela Yape y Plin | `pasarela-billetera.html` | HU02 |
| 24 · Pasarela tarjeta bancaria | `pasarela-tarjeta.html` | HU02 |
| 25 · Filtrar recargas | `filtrar-recargas.html` | HU07 |
| Tab Mi cuenta (navegación inferior) | `mi-cuenta.html` | Transversal |

## Notas para pruebas rápidas
- **Pago no completado (Pantalla 07):** En `pasarela-tarjeta.html`, ingresa `000` en el campo CVV para activar el flujo alternativo de pago rechazado.
- **Tarifa CONADIS (Pantalla 26):** Selecciona la tarjeta **Mamá (•••• 7742)** en `selector-familiar.html` y haz clic en **Ver detalle y tarifa de la tarjeta**.
