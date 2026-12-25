# Papan Tim

Papan kanban untuk dipakai bersama tim, dengan login Google. Setiap kartu juga sebuah papan. Satu kartu bisa tampil di beberapa papan, dan perubahannya langsung sama di semuanya.

- `docs/`: aplikasinya, HTML dan JavaScript biasa tanpa proses build
- `database.rules.json`: aturan yang menjaga data. Disusun oleh `alat/aturan.mjs`; ubah di sana, bukan di hasilnya
- `uji/`: uji aturan dan uji aplikasi di simulasi Firebase (`npm install`, lalu `npm run uji`; perlu Java 21)

Data papan ada di Firebase, tidak pernah di repo ini. Jangan menaruh isi proyek di repo.

## Memasang

1. Buat proyek Firebase baru, khusus untuk aplikasi ini.
2. Authentication, tab Sign-in method: aktifkan Google. Login lain tidak perlu, dan aturan database memang menolaknya.
3. Realtime Database: buat database dalam locked mode.
4. Tab Rules: ganti seluruh isinya dengan `database.rules.json`, lalu Publish.
5. Project settings, Your apps: tambahkan aplikasi Web. Salin `apiKey`, `authDomain`, `projectId`, dan `databaseURL` ke `docs/config.js` (`databaseURL` ke `PAPAN_DB`).
6. GitHub Pages: Settings, Pages, Deploy from a branch, `main`, folder `/docs`. Lalu tambahkan alamatnya (tanpa jalur, misalnya `nama.github.io`) di Firebase: Authentication, Settings, Authorized domains.

## Peran

| Peran | Bisa |
| --- | --- |
| Pemilik | Semua, termasuk mengatur anggota, menghapus selamanya, dan memulihkan cadangan |
| Editor | Membuat, mengubah, memindah, dan mengarsipkan |
| Hanya lihat | Membaca |
