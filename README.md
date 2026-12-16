# Dapur Bersama

Aplikasi berbagi resep berbasis Expo dan React Native. Tampilan mengikuti prototipe di `instruksi/`.

## Menjalankan aplikasi

```bash
npm install
npx expo start
```

Tab utama: Beranda, Cari, Buat, Favorit, dan Profil. Detail resep, komentar, autentikasi, pengaturan, serta alur membuat/mengedit resep tersedia dari aplikasi. Supabase dipakai untuk autentikasi, tabel resep, komentar, suka, bookmark, dan Storage foto.

## Menyiapkan Supabase

Lakukan langkah-langkah berikut satu kali:

1. Di Supabase Dashboard, buka **SQL Editor**, pilih **New query**, lalu buka [schema.sql](./supabase/schema.sql) di editor kode ini. Salin seluruh isinya ke query baru dan tekan **Run**. Skrip membuat tabel, kategori, trigger profil otomatis, Row Level Security, policy, fungsi simpan resep, dan bucket foto.
2. Buka **Project Settings → API Keys** (atau **Connect**) dan salin **Project URL** serta **Publishable key**. Jangan pernah menggunakan `service_role` atau secret key di aplikasi.
3. Salin `.env.example` menjadi `.env.local`, lalu ganti kedua nilainya dengan milik project Supabase. `.env.local` sudah diabaikan Git.
4. Di **Authentication → Sign In / Providers → Email**, aktifkan provider Email. Biarkan verifikasi email aktif; pengguna perlu membuka email konfirmasi setelah mendaftar.
5. Hentikan Expo jika sedang berjalan, lalu mulai ulang dengan `npx expo start -c` agar konfigurasi baru terbaca.
6. Daftar melalui aplikasi. Profil dibuat otomatis. Setelah masuk, coba buat resep, unggah foto, simpan favorit, lalu buka Supabase **Table Editor** untuk memastikan datanya tersimpan.

Jika query SQL menampilkan error, jangan jalankan potongan acak: salin pesan error dan minta bantuan. Skrip aman dijalankan ulang untuk memperbaiki policy/schema.

Paket integrasi sudah tercantum di proyek. Jika instalasi dependency belum dilakukan, jalankan di terminal proyek:

```bash
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage react-native-url-polyfill expo-image-picker
```

Dokumentasi: [Supabase Auth untuk React Native](https://supabase.com/docs/guides/auth/quickstarts/react-native) · [Supabase Storage uploads](https://supabase.com/docs/guides/storage/uploads/standard-uploads).
