# Panduan Dapur Bersama

Panduan ini menjelaskan cara mengambil kode aplikasi dari GitHub, menjalankannya di komputer, menghubungkannya ke Supabase, dan menggunakan fitur aplikasi.

## 1. Persiapan

Siapkan:

- **Git** untuk mengunduh proyek dari GitHub.
- **Node.js** (disarankan versi LTS) dan npm.
- Akun Supabase dan akses ke project Supabase yang digunakan aplikasi.
- Opsional: **Expo Go** di ponsel untuk mencoba aplikasi.

## 2. Clone proyek dari GitHub

1. Buka repository Dapur Bersama di GitHub.
2. Tekan **Code**, pilih **HTTPS**, lalu salin alamat repository.
3. Buka terminal (misalnya terminal di VS Code), kemudian jalankan:

   ```powershell
   git clone https://github.com/USERNAME/NAMA-REPOSITORY.git
   cd NAMA-REPOSITORY
   ```

   Ganti `USERNAME` dan `NAMA-REPOSITORY` dengan alamat dan nama repository yang sebenarnya.

> Jika repository belum di-push ke GitHub, lakukan push terlebih dahulu. URL remote GitHub belum tersedia di konfigurasi lokal proyek ini.

## 3. Setup aplikasi

Di terminal, pastikan berada di folder proyek. Instal dependency:

```powershell
npm install
```

Buat file konfigurasi lokal dengan menyalin template:

```powershell
Copy-Item .env.example .env.local
```

Buka `.env.local`, lalu isi nilainya dari Supabase:

```env
EXPO_PUBLIC_SUPABASE_URL=https://project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_key-dari-project
```

Gunakan **Project URL** dan **Publishable key** dari project yang benar. URL harus berakhir dengan `.supabase.co`; jangan sertakan `/rest/v1/`. Jangan gunakan `Secret key` atau `service_role`.

Simpan `.env.local`, lalu jalankan:

```powershell
npx expo start -c
```

Untuk membuka versi web, tekan `w` di terminal Expo atau buka alamat web yang ditampilkan terminal. Untuk mencoba di ponsel, buka Expo Go dan pindai QR code; pastikan ponsel dan komputer terhubung ke jaringan yang sama.

## 4. Supabase yang terhubung

### Jika menggunakan project Supabase yang sama

Project Supabase menyimpan data secara online. Komputer lain dapat memakai database yang sama dengan mengisi Project URL dan Publishable key yang sama pada `.env.local`. Akun dan resep yang dibuat dari perangkat mana pun akan tersimpan di project tersebut.

Skema database aplikasi sudah disiapkan melalui `supabase/schema.sql`. Jika skrip ini **sudah pernah berhasil dijalankan** pada project yang sama, tidak perlu menjalankannya lagi.

### Jika menggunakan project Supabase baru

1. Buka Supabase Dashboard untuk project baru.
2. Pilih **SQL Editor → New query**.
3. Buka `supabase/schema.sql` dari proyek, salin seluruh isinya ke query, lalu tekan **Run**.
4. Di **Authentication → Sign In / Providers**, pastikan provider **Email** aktif.
5. Salin Project URL dan Publishable key dari project baru, lalu masukkan ke `.env.local`.
6. Mulai ulang aplikasi dengan `npx expo start -c`.

Skrip menyiapkan tabel profil dan resep, kategori, bahan, langkah, suka, bookmark, komentar, aturan Row Level Security (RLS), serta bucket gambar resep.

### Keamanan konfigurasi

- Jangan unggah `.env.local` ke GitHub. File ini diabaikan oleh Git.
- `.env.example` boleh disimpan di GitHub karena hanya berisi contoh nama variabel.
- Publishable key memang digunakan di aplikasi klien. Jangan pernah memasukkan atau membagikan **Secret key** maupun `service_role`.
- Data dilindungi oleh kebijakan RLS. Pengguna hanya dapat mengubah resep dan data terkait miliknya sendiri.

## 5. Alur penggunaan aplikasi

1. **Buka aplikasi.** Beranda menampilkan resep publik dan kategori. Jika database masih kosong, aplikasi menampilkan pesan bahwa belum ada resep.
2. **Buat akun.** Pilih menu Profil atau tombol masuk, lalu pilih **Buat akun**. Isi nama, email, kata sandi minimal 6 karakter, dan konfirmasi kata sandi.
3. **Konfirmasi email.** Jika Supabase meminta verifikasi, buka email konfirmasi sebelum masuk.
4. **Masuk.** Gunakan email dan kata sandi akun yang sudah didaftarkan. Akun dibuat melalui Supabase Auth; profil aplikasi dibuat otomatis.
5. **Jelajahi resep.** Cari resep, pilih kategori, lalu buka resep untuk melihat bahan dan langkah memasak.
6. **Berinteraksi.** Setelah masuk, pengguna dapat menyukai resep, menyimpan favorit, dan menulis komentar.
7. **Buat resep.** Pilih tab **Buat**, isi informasi resep, bahan, langkah, dan foto bila ada, lalu simpan.
8. **Kelola resep sendiri.** Pemilik resep dapat mengedit atau menghapus resepnya. Perubahan juga tersimpan di Supabase.
9. **Kelola akun.** Dari Profil atau Pengaturan, pengguna dapat mengubah informasi profil, mengganti kata sandi, atau keluar.

Untuk memeriksa data yang tersimpan, buka Supabase Dashboard → **Table Editor**. Akun tersedia di **Authentication → Users**; profil, resep, bahan, langkah, komentar, suka, dan bookmark tersedia pada tabel masing-masing.

## 6. Jika aplikasi belum tersambung

- Pastikan nama file tepat `.env.local` dan letaknya di folder utama proyek.
- Periksa kedua nama variabel di file; jangan menambahkan `/rest/v1/` ke Project URL.
- Pastikan Publishable key berasal dari project yang sama dengan URL.
- Setelah mengubah `.env.local`, hentikan Expo lalu jalankan lagi `npx expo start -c`.
- Jika muncul pesan tabel tidak ditemukan, pastikan `supabase/schema.sql` sudah dijalankan pada project yang digunakan.
- Jika pendaftaran meminta konfirmasi email, konfirmasi email terlebih dahulu sebelum mencoba masuk.