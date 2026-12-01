export function chatErrorMessage(status, code, fallback = '') {
  if (code === 'PROFILE_REQUIRED' || status === 428) return 'Isi nama Anda dulu untuk melanjutkan chat.';
  if (code === 'EMAIL_UNAVAILABLE') return 'Notifikasi email belum tersedia. Anda tetap bisa melanjutkan chat.';
  if (code === 'EMAIL_SEND_FAILED') return 'Email belum berhasil dikirim. Periksa alamat Anda dan coba lagi sebentar.';
  if (status === 404 || code === 'NOT_FOUND') return 'Layanan chat sedang disiapkan. Silakan coba lagi sebentar atau hubungi tim Neartech melalui WhatsApp.';
  if (status === 429) return fallback || 'Pesan masuk terlalu cepat. Tunggu sebentar, lalu coba lagi.';
  if (status >= 500) return 'Chat belum bisa terhubung. Isian dan draft Anda tetap ada. Silakan coba lagi sebentar.';
  if (status === 0 || /fetch|edge function|network|timeout|aborted|failed to send/i.test(fallback)) return 'Chat belum bisa terhubung. Silakan coba lagi sebentar. Isian Anda tetap ada.';
  return fallback || 'Permintaan belum berhasil. Silakan coba lagi.';
}
