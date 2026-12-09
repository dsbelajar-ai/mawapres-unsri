/**
 * js/config.js — Konfigurasi Frontend (R11: bebas rahasia, hanya URL endpoint).
 *
 * Cara mengaktifkan Backend Google Apps Script (Produksi):
 * 1. Tempelkan URL Web App (/exec) hasil Deploy Apps Script pada GAS_API_URL.
 * 2. Ubah USE_MOCK menjadi false.
 */
window.CONFIG = {
  GAS_API_URL: 'https://script.google.com/macros/s/AKfycbyqUy3Z0MSyBAMKzG_lKXs9aTlAUslrUPZQ9J42lLBQs0NojhUJzU1h5BqJ8GCTCNEh/exec',
  USE_MOCK: false,
  APP_VERSION: '1.0.0'
};
