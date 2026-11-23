export const solutionDetails = {
  ai: {
    id: 'solution-ai',
    name: 'AI Solutions',
    subtitle: 'Asisten AI untuk pelanggan, penjualan, dan pekerjaan tim',
    color: '#7C3AED',
    description: 'Penerapan AI untuk membantu pekerjaan sehari-hari menggunakan informasi dan data bisnis Anda. Empat layanan berikut dapat disesuaikan dengan alur kerja, sumber informasi, dan kebutuhan tim.',
    target: 'Tim layanan pelanggan, sales, HR, operasional, dan manajemen',
    actionLabel: 'Konsultasikan Solusi AI',
    moduleDetails: [
      {
        title: 'AI Customer Service',
        description: 'Menjawab pertanyaan rutin tentang jam operasional, produk, harga, lokasi, dan kebijakan dari informasi bisnis yang disiapkan. Asisten dapat mengumpulkan detail permintaan seperti reservasi dan meneruskan kasus khusus kepada staf.',
        example: 'Pelanggan bertanya jam buka restoran lalu meminta meja untuk enam orang. AI menjawab dan mengumpulkan detail reservasi sebelum diproses sistem atau staf.',
      },
      {
        title: 'AI Sales Assistant',
        description: 'Membaca dan merangkum informasi lead, membantu mengelompokkan prioritas hot, warm, atau cold, lalu menyiapkan draf follow-up dan catatan CRM. Tim sales tetap meninjau peluang dan menentukan komunikasi akhir.',
        example: 'Restoran yang membutuhkan website dan POS dengan anggaran jelas ditandai sebagai lead prioritas. AI menyiapkan ringkasan kebutuhan dan draf pesan untuk sales.',
      },
      {
        title: 'AI Internal Assistant',
        description: 'Menjadikan SOP, katalog, daftar harga, dokumen HR, dan panduan kerja yang diizinkan sebagai sumber jawaban melalui chat. Karyawan dapat melihat rujukan dokumen untuk memeriksa aturan aslinya.',
        example: 'Karyawan menanyakan prosedur refund. AI merangkum langkah dari SOP internal dan menunjukkan bagian dokumen yang menjadi rujukan.',
      },
      {
        title: 'AI Data Analyst',
        description: 'Membantu membandingkan data bisnis, menemukan pola perubahan, menjelaskan kemungkinan penyebab, dan menyusun pilihan tindakan. Keputusan bisnis tetap berada di tangan pemilik atau tim.',
        example: 'Saat penjualan turun, AI menunjukkan periode, jam, atau produk yang paling berpengaruh dan memberi opsi promo untuk dipertimbangkan.',
      },
    ],
  },
  automation: {
    id: 'solution-automation',
    name: 'Business Automation',
    subtitle: 'Otomatisasi pekerjaan berulang dari awal hingga tindak lanjut',
    color: '#047857',
    description: 'Menghubungkan tahapan kerja, data pelanggan, dan komunikasi melalui aturan yang disepakati bersama. Tujuannya mengurangi input berulang, memperjelas penanggung jawab, dan menjaga pekerjaan tetap terpantau.',
    target: 'Tim operasional, administrasi, layanan pelanggan, pemasaran, dan sales',
    actionLabel: 'Konsultasikan Otomatisasi Bisnis',
    moduleDetails: [
      {
        title: 'Workflow Automation',
        description: 'Menyusun alur otomatis berdasarkan pemicu, kondisi, dan persetujuan. Setiap tahapan dapat membuat tugas, mengirim pemberitahuan, atau memperbarui status sehingga proses lebih mudah diikuti.',
        example: 'Pengajuan pembelian diteruskan ke atasan. Setelah disetujui, sistem membuat tugas pengadaan dan memberi tahu pemohon tentang statusnya.',
      },
      {
        title: 'CRM Automation',
        description: 'Mengotomatisasi pekerjaan di dalam pengelolaan hubungan pelanggan, seperti pencatatan aktivitas, pengingat tindak lanjut, dan pembaruan tahap penjualan berdasarkan aturan bisnis.',
        example: 'Saat penawaran dikirim, sistem mencatat aktivitas dan membuat pengingat agar sales menghubungi pelanggan kembali pada jadwal yang ditentukan.',
      },
      {
        title: 'WhatsApp Automation',
        description: 'Menyiapkan alur pesan WhatsApp untuk konfirmasi, pengingat, dan informasi layanan berdasarkan kejadian tertentu. Isi pesan, jadwal, dan pengalihan ke petugas disesuaikan dengan kebutuhan bisnis.',
        example: 'Pelanggan menerima konfirmasi pemesanan dan pengingat jadwal. Balasan yang membutuhkan bantuan lebih lanjut diarahkan ke tim layanan.',
      },
      {
        title: 'Lead Management',
        description: 'Mengumpulkan, mengelompokkan, dan membagikan calon pelanggan kepada tim yang tepat. Sumber lead, kebutuhan, penanggung jawab, dan status tindak lanjut dicatat agar peluang tidak terlewat.',
        example: 'Formulir minat dari website menjadi lead baru, ditugaskan ke sales terkait, lalu dipantau dari kontak pertama hingga keputusan pelanggan.',
      },
    ],
  },
  software: {
    id: 'solution-software',
    name: 'Software Solutions',
    subtitle: 'Pengembangan aplikasi yang mengikuti kebutuhan bisnis Anda',
    color: '#2563EB',
    description: 'Merancang dan membangun sistem digital berdasarkan proses bisnis, peran pengguna, dan tujuan penggunaan. Pilihan bentuk aplikasi serta integrasinya ditentukan sesuai kebutuhan operasional dan pelanggan.',
    target: 'Bisnis yang membutuhkan sistem internal, kanal digital, atau aplikasi pelanggan',
    actionLabel: 'Diskusikan Kebutuhan Software',
    moduleDetails: [
      {
        title: 'Custom Software',
        description: 'Aplikasi khusus untuk menangani proses yang belum terlayani oleh perangkat lunak umum. Formulir, alur persetujuan, hak akses, dan pengelolaan data dirancang mengikuti cara kerja perusahaan.',
        example: 'Perusahaan membutuhkan sistem pengajuan pembelian dengan persetujuan bertingkat, pencatatan anggaran, dan pemantauan proses pengadaan.',
      },
      {
        title: 'Website',
        description: 'Website untuk memperkenalkan bisnis, menampilkan layanan atau katalog, dan menerima permintaan pelanggan. Struktur halaman, pengelolaan konten, dan tampilan mobile disesuaikan dengan tujuan bisnis.',
        example: 'Website perusahaan menampilkan portofolio, menjelaskan paket layanan, dan menyediakan formulir konsultasi yang diterima oleh tim sales.',
      },
      {
        title: 'Mobile App',
        description: 'Aplikasi ponsel untuk memudahkan pelanggan atau karyawan menjalankan aktivitas utama. Fitur, platform, dan integrasi dipilih berdasarkan kebutuhan pengguna saat bekerja atau mengakses layanan.',
        example: 'Petugas lapangan mencatat kunjungan dan mengirim laporan melalui ponsel, lalu tim kantor memantau hasil pekerjaan dalam satu sistem.',
      },
      {
        title: 'CRM & Dashboard',
        description: 'Sistem untuk mengelola data pelanggan, riwayat interaksi, serta tahapan penjualan, dilengkapi dashboard pemantauan. Setiap peran mendapat tampilan informasi yang relevan dengan pekerjaannya.',
        example: 'Sales mencatat aktivitas pelanggan, sementara manajer melihat jumlah peluang, nilai penawaran, dan pencapaian tim dari dashboard.',
      },
    ],
  },
  data: {
    id: 'solution-data',
    name: 'Data & Intelligence',
    subtitle: 'Mengubah data menjadi informasi yang bisa digunakan untuk bertindak',
    color: '#C2410C',
    description: 'Membantu tim memahami kinerja bisnis melalui indikator, analisis, laporan, dan penjelasan berbantuan AI. Cakupan pengolahan mengikuti sumber data yang tersedia dan pertanyaan bisnis yang ingin dijawab.',
    target: 'Pemilik bisnis, manajemen, keuangan, pemasaran, dan tim operasional',
    actionLabel: 'Diskusikan Kebutuhan Data',
    moduleDetails: [
      {
        title: 'Business Dashboard',
        description: 'Menyajikan indikator utama dalam grafik dan ringkasan yang mudah dipantau. Data dapat ditampilkan menurut periode, cabang, atau kategori agar kondisi bisnis terlihat dalam satu tampilan.',
        example: 'Pemilik bisnis melihat penjualan, jumlah transaksi, dan stok per cabang untuk mengetahui cabang yang perlu mendapat perhatian.',
      },
      {
        title: 'Analytics',
        description: 'Menganalisis tren, perbandingan, dan hubungan antarbagian data untuk menjawab pertanyaan bisnis. Tim dapat memahami perubahan kinerja dan menelusuri faktor yang perlu diperiksa.',
        example: 'Tim membandingkan penjualan sebelum dan sesudah promosi, lalu melihat produk dan kelompok pelanggan yang paling banyak merespons.',
      },
      {
        title: 'Reporting',
        description: 'Menyusun laporan berkala dengan format, indikator, dan periode yang konsisten. Ringkasan serta rincian data membantu evaluasi rutin tanpa menyusun ulang laporan dari awal.',
        example: 'Laporan bulanan merangkum pendapatan, biaya, dan pencapaian target tiap cabang sebagai bahan rapat manajemen.',
      },
      {
        title: 'AI-powered Insights',
        description: 'Menggunakan AI untuk membantu menjelaskan pola, menyoroti perubahan yang tidak biasa, dan menyusun saran pemeriksaan. Hasilnya menjadi bahan bagi tim dalam menentukan tindakan berikutnya.',
        example: 'Ketika penjualan suatu produk turun, AI membantu merangkum perubahan yang terlihat dan menyarankan pengecekan stok, harga, atau aktivitas promosi.',
      },
    ],
  },
};
