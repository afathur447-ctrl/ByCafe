BYCAFE — PROJECT WEBSITE & KASIR
================================

1. TEKNOLOGI YANG DIGUNAKAN
- HTML  : menyusun isi halaman, tombol, formulir, dan kartu menu.
- CSS   : mengatur warna, ukuran, jarak, layout, dan tampilan responsif.
- JavaScript: menjalankan fitur seperti login, keranjang, pencarian, filter, dan sidebar.

Project utama berjalan dengan HTML, CSS, dan JavaScript biasa (vanilla JavaScript).
Tidak membutuhkan React, TypeScript, atau file TSX.

2. STRUKTUR FOLDER
- index.html  : mengarahkan pengunjung ke halaman Home.
- html/       : seluruh halaman website dan sistem kasir.
- css/        : seluruh aturan tampilan website.
- js/         : fungsi interaktif website.
- images/     : foto menu, ilustrasi, dan aset gambar.
- PANDUAN-KODE-SMK.txt : penjelasan project dengan bahasa sederhana.

3. CARA MENJALANKAN PROJECT DENGAN XAMPP
1. Ekstrak folder ByCafe ke C:\xampp\htdocs\tugas\
2. Buka XAMPP, lalu jalankan Apache.
3. Buka browser dan kunjungi:
   http://localhost/tugas/ByCafe/index.html
4. Jika halaman tidak terbuka, pastikan nama folder dan alamat URL sama.

4. HALAMAN PENTING
- html/home.html             : halaman utama website.
- html/menu.html             : halaman menu untuk pengunjung website.
- html/guest-login.html      : formulir masuk pelanggan.
- html/pelanggan-menu.html   : katalog menu pelanggan dengan foto.
- html/login.html            : login staf/kasir.
- html/owner-login.html      : login owner.
- html/kasir.html            : halaman kasir / transaksi baru.
- html/transaksi.html        : riwayat transaksi.
- html/dashboard.html        : dashboard dan laporan owner.
- html/kelola-menu.html      : pengelolaan menu oleh owner.
- html/laporan-karyawan.html : laporan untuk staf.
- html/profil.html           : profil pengguna.

5. FILE JAVASCRIPT PENTING
- js/sidebar.js       : membuat sidebar dan mengatur akses berdasarkan role.
- js/interactions.js  : efek suara, notifikasi, dan interaksi umum.
- js/bycafe-login.js  : interaksi halaman login.
- js/bycafe-guest.js  : login pelanggan, pencarian menu, dan favorit pelanggan.
- js/bycafe-motion.js : animasi tambahan dan smooth scrolling. Animasi ini opsional; jika layanan CDN tidak tersedia, halaman tetap dapat digunakan.
- js/lucide.min.js    : library ikon Lucide versi terkompresi. Jangan diedit manual.

6. CATATAN
- Folder TSX sudah dihapus karena file di dalamnya tidak dipakai oleh halaman website saat dijalankan.
- Tampilan pelanggan tetap memakai foto menu. Tampilan kasir menggunakan kartu menu berbasis teks agar tidak perlu memuat foto produk.
- Gambar QRIS tetap dipakai pada bagian pembayaran.
- Owner dan pelanggan tidak diubah dalam revisi penyederhanaan ini.
- Autentikasi project masih berbasis frontend dan localStorage. Ini cocok untuk demo/tugas, bukan sistem produksi yang menyimpan data penting.
- Peta menggunakan OpenStreetMap dan membutuhkan koneksi internet.
