# Deskripsi project

    Recipe Sharing App adalah aplikasi untuk berbagi resep makanan, menemukan

resep dari pengguna lain, dan menyimpan resep favorit.
Aplikasi ini memiliki konsep seperti komunitas memasak sederhana.

Contoh penggunaan:
Seorang pengguna ingin membuat resep nasi goreng.
Pengguna dapat:
● Membuat resep baru.
● Mengunggah foto hasil masakan.
● Menambahkan bahan-bahan.
● Menuliskan langkah memasak.
● Menentukan kategori resep.
● Membagikan resep kepada pengguna lain.
Pengguna lain dapat melihat resep tersebut, memberikan like, menulis
komentar,dan menyimpan resep ke daftar favorit.

Halaman yang harus dibuat
Terdapat 11 halaman utama untuk project ini.
Daftar halaman Recipe Sharing App
a. Login & Register
Halaman autentikasi pengguna.
Fungsi:
● Register menggunakan email/password.
● Login.
● Validasi input.
● Menyimpan session pengguna.
Integrasi: Supabase Auth.
b. Home / Recipe Feed
Halaman utama untuk menemukan resep.
Fungsi:
● Menampilkan daftar resep terbaru.
● Menampilkan resep populer.
● Menampilkan rekomendasi resep.
● Menampilkan kategori makanan.
● Menampilkan foto, nama resep, dan pembuat resep.
● Like dan bookmark secara cepat.
Integrasi: recipes, profiles, recipe_likes, recipe_bookmarks.

# Halaman yang harus dibuat

Terdapat 11 halaman utama untuk project ini.
Daftar halaman Recipe Sharing App

a. Login & Register
Halaman autentikasi pengguna.
Fungsi:
● Register menggunakan email/password.
● Login.
● Validasi input.
● Menyimpan session pengguna.
Integrasi: Supabase Auth.

b. Home / Recipe Feed
Halaman utama untuk menemukan resep.
Fungsi:
● Menampilkan daftar resep terbaru.
● Menampilkan resep populer.
● Menampilkan rekomendasi resep.
● Menampilkan kategori makanan.
● Menampilkan foto, nama resep, dan pembuat resep.
● Like dan bookmark secara cepat.
Integrasi: recipes, profiles, recipe_likes, recipe_bookmarks.

c. Search Recipe
Halaman pencarian resep.
Fungsi:
● Search berdasarkan nama resep.
● Filter berdasarkan kategori.
● Filter berdasarkan waktu memasak.
● Filter berdasarkan tingkat kesulitan.
● Sort berdasarkan terbaru atau populer.
Integrasi: recipes, categories.

d. Recipe Detail
Halaman untuk melihat informasi lengkap resep.
Fungsi:
● Menampilkan foto makanan.
● Nama dan deskripsi resep.
● Nama pembuat resep.
● Waktu persiapan.
● Waktu memasak.
● Jumlah porsi.
● Tingkat kesulitan.
● Daftar bahan.
● Langkah memasak.
● Like, bookmark, dan komentar.
Integrasi: recipes, recipe_ingredien

e. Create Recipe
Halaman untuk membuat resep baru.
Fungsi:
● Input nama resep.
● Input deskripsi.
● Upload foto makanan.
● Memilih kategori.
● Mengatur waktu persiapan.
● Mengatur waktu memasak.
● Mengatur jumlah porsi.
● Memilih tingkat kesulitan.
Integrasi: recipes dan Supabase Storage.

f. Manage Ingredients & Steps
Halaman untuk mengatur bahan dan instruksi memasak.
Fungsi:
● Menambahkan bahan makanan.
● Menentukan jumlah bahan.
● Menentukan satuan bahan.
● Menghapus bahan.
● Menambahkan langkah memasak.
● Mengubah urutan langkah memasak.
● Mengunggah foto untuk langkah tertentu (opsional).
Integrasi: recipe_ingredients, recipe_steps

g. Edit Recipe
Halaman untuk memperbarui resep milik pengguna.
Fungsi:
● Mengubah informasi resep.
● Mengganti foto makanan.
● Mengubah kategori.
● Mengubah bahan.
● Mengubah langkah memasak.
● Menghapus resep.
Integrasi: tabel resep dan tabel turunannya.

h. My Favorites / Bookmarks
Halaman untuk menampilkan resep yang disimpan pengguna.
Fungsi:
● Melihat daftar resep favorit.
● Membuka detail resep.
● Menghapus bookmark.
● Filter resep berdasarkan kategori.
Integrasi: recipe_bookmarks, recipes.

i. Comments
Halaman atau section komentar pada detail resep.
Fungsi:
● Melihat komentar pengguna.
● Menambahkan komentar.
● Mengubah komentar sendiri.
● Menghapus komentar sendiri.
● Menampilkan waktu komentar.
Integrasi: recipe_comments.

j. User Profile
Halaman profil pengguna.
Fungsi:
● Menampilkan foto profil.
● Menampilkan nama pengguna.
● Menampilkan bio.
● Menampilkan jumlah resep.
● Menampilkan resep yang dibuat.
● Edit profil jika membuka profil sendiri.
Integrasi: profiles, recipes.

k. Settings
Halaman konfigurasi akun.
Fungsi:
● Mengubah password.
● Mengatur preferensi aplikasi.
● Logout.
● Mengakses informasi aplikasi.
Integrasi: Supabase Auth dan penyimpanan lokal.
