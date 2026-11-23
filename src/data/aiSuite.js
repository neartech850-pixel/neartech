export const aiSuiteIndustries = [
  {
    id: 'retail',
    name: 'Near Retail',
    description: 'Contoh penerapan untuk toko dan bisnis retail.',
    examples: [
      { product: 'AI Customer Service', task: 'Menjawab informasi produk, stok, status pesanan, dan kebijakan retur.', question: 'Apakah sepatu ukuran 42 masih tersedia?' },
      { product: 'AI Sales Assistant', task: 'Membantu rekomendasi produk dan menyiapkan tindak lanjut calon pembeli.', question: 'Pelanggan mana yang perlu saya follow-up hari ini?' },
      { product: 'AI Internal Assistant', task: 'Mencari SOP kasir, prosedur retur, dan panduan inventaris.', question: 'Bagaimana prosedur retur barang yang rusak?' },
      { product: 'AI Data Analyst', task: 'Membaca omzet, margin, produk terlaris, dan kebutuhan stok.', question: 'Produk apa yang paling laris bulan ini?' },
    ],
  },
  {
    id: 'school',
    name: 'Near School',
    description: 'Contoh penerapan untuk administrasi dan layanan sekolah.',
    examples: [
      { product: 'AI Customer Service', task: 'Menjawab pertanyaan umum tentang pendaftaran, jadwal, dan layanan sekolah.', question: 'Kapan pendaftaran siswa baru dibuka?' },
      { product: 'AI Sales Assistant', task: 'Merapikan prospek pendaftaran dan menyiapkan tindak lanjut untuk ditinjau staf.', question: 'Calon pendaftar mana yang perlu dihubungi?' },
      { product: 'AI Internal Assistant', task: 'Membantu staf menemukan SOP akademik dan dokumen administrasi yang diizinkan.', question: 'Apa langkah pengajuan surat keterangan siswa?' },
      { product: 'AI Data Analyst', task: 'Merangkum tren pendaftaran, kehadiran, dan indikator operasional sekolah.', question: 'Bagaimana tren pendaftaran tahun ini?' },
    ],
  },
  {
    id: 'resto',
    name: 'Near Resto',
    description: 'Contoh penerapan untuk restoran dan bisnis F&B.',
    examples: [
      { product: 'AI Customer Service', task: 'Menjawab pertanyaan menu, jam buka, reservasi, dan status pesanan.', question: 'Apakah malam ini masih bisa reservasi?' },
      { product: 'AI Sales Assistant', task: 'Membantu mengelola permintaan katering dan menyiapkan penawaran.', question: 'Prospek katering mana yang harus ditindaklanjuti?' },
      { product: 'AI Internal Assistant', task: 'Mencari SOP dapur, layanan, stok, dan penanganan keluhan.', question: 'Bagaimana prosedur menangani pesanan yang salah?' },
      { product: 'AI Data Analyst', task: 'Membandingkan penjualan menu, jam ramai, dan kebutuhan bahan.', question: 'Menu apa yang paling laris minggu ini?' },
    ],
  },
];

export const aiSuiteCapabilities = [
  { title: 'Workflow Automation', description: 'Susun alur dari permintaan masuk, pencarian data, hingga draf tindakan dan persetujuan staf.' },
  { title: 'Document Intelligence', description: 'Ekstrak, kelompokkan, dan rangkum informasi dari dokumen yang disediakan organisasi.' },
  { title: 'Knowledge Studio', description: 'Kelola FAQ, SOP, dan sumber jawaban resmi beserta versi dan hak aksesnya.' },
  { title: 'Control Center', description: 'Pantau aktivitas, kualitas jawaban, penggunaan model, biaya, dan eskalasi ke manusia.' },
];

export const aiSuiteFlow = [
  { title: 'Pengguna bertanya', description: 'Pelanggan atau staf mengirim permintaan melalui kanal yang tersedia.' },
  { title: 'Konteks diperiksa', description: 'Mesin AI mengenali kebutuhan dan memeriksa izin akses.' },
  { title: 'Sumber dicari', description: 'Data bisnis, pengetahuan resmi, atau integrasi yang diizinkan digunakan.' },
  { title: 'Hasil divalidasi', description: 'Sumber dan batas tindakan diperiksa; staf menyetujui tindakan penting.' },
  { title: 'Jawaban disampaikan', description: 'Pengguna menerima jawaban, insight, atau draf yang bisa ditinjau.' },
];

export const aiProductDemos = {
  'customer-service': [
    { prompt: 'Besok restoran buka jam berapa?', response: 'Menurut informasi contoh, restoran buka pukul 10.00–22.00 WIB. Untuk jam operasional sebenarnya, asisten memakai FAQ bisnis yang Anda terbitkan.', source: 'FAQ jam operasional' },
    { prompt: 'Saya ingin reservasi untuk enam orang.', response: 'Saya bisa mencatat tanggal, waktu, nama, dan kontak Anda. Permintaan reservasi perlu dikonfirmasi oleh sistem atau staf sebelum dinyatakan berhasil.', source: 'Alur reservasi' },
  ],
  'sales-assistant': [
    { prompt: 'Lead mana yang perlu ditindaklanjuti?', response: 'Contoh prioritas: prospek yang sudah menyampaikan kebutuhan, anggaran, dan waktu pembelian. Tim sales tetap meninjau urutan dan mengirim pesan akhir.', source: 'Contoh kriteria lead' },
    { prompt: 'Buat draf follow-up untuk Restoran A.', response: 'Halo Tim Restoran A, terima kasih telah menjelaskan kebutuhan website dan POS. Apakah Anda bersedia menjadwalkan diskusi singkat untuk membahas alur operasional dan ruang lingkup proyek?', source: 'Contoh draf, belum dikirim' },
  ],
  'internal-assistant': [
    { prompt: 'Bagaimana prosedur refund?', response: 'Menurut contoh SOP Refund: periksa bukti transaksi, verifikasi alasan pengajuan, lalu teruskan persetujuan sesuai batas kewenangan. Periksa dokumen resmi sebelum menjalankan proses.', source: 'Contoh SOP Refund' },
    { prompt: 'Siapa yang menyetujui refund?', response: 'Persetujuan mengikuti matriks kewenangan dalam SOP organisasi. Jika dokumen tersebut belum tersedia atau Anda tidak punya akses, asisten harus mengarahkan pertanyaan ke penanggung jawab.', source: 'Contoh aturan akses' },
  ],
  'data-analyst': [
    { prompt: 'Kenapa penjualan bulan ini turun?', response: 'Dalam contoh data, penjualan turun 8% dan penurunan terbesar terjadi pada hari kerja pukul 14.00–17.00. Hubungan ini belum membuktikan penyebab; bandingkan periode dan konteks operasional.', source: 'Data ilustratif' },
    { prompt: 'Apa yang bisa dicoba?', response: 'Uji promosi pada jam yang melemah atau paket makanan dan minuman, lalu bandingkan hasilnya dengan periode setara. Rekomendasi perlu ditinjau pemilik bisnis.', source: 'Saran ilustratif' },
  ],
};
