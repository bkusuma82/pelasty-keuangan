# Keuangan PELASTY – Dana Indonesiana (versi web)

Halaman statis (GitHub Pages) + Supabase (login Google, database, lampiran).

- Tanpa login: hanya layar "Masuk dengan Google".
- Login, email belum terdaftar: ditolak ("akun belum terdaftar").
- **Pembaca**: hanya melihat laporan.
- **Penginput**: menambah, mengubah, dan menghapus transaksi, serta mengunggah lampiran.
- **Admin**: semua hak penginput, ditambah mengelola daftar anggota (tab *Anggota*).

Aturan akses dijaga di database (Row Level Security), bukan hanya di tampilan. Riwayat perubahan hanya bisa ditambah, tidak bisa diubah atau dihapus. Nama penginput diambil dari akun Google yang login, bukan dari isian.

## Isi folder

| Berkas | Fungsi |
|---|---|
| `index.html` | Aplikasi |
| `config.js` | URL dan anon key Supabase (aman dipublikasikan; data tetap dilindungi RLS) |
| `supabase/schema.sql` | Tabel, aturan akses, bucket lampiran |
| `supabase/seed.sql` | RAB dan data awal (ganti `EMAIL_ADMIN`) |

Data keuangan tidak ada di repo. RAB dan transaksi hanya tersimpan di Supabase dan baru dimuat setelah login.

## Langkah pemasangan

1. **Supabase**: proyek `pelasty-keuangan` (ref `kviohiashxmphguthyhv`) sudah dibuat, skema dan data awal sudah dimuat, admin pertama: bkusuma82@gmail.com.
2. **Google OAuth** (Google Cloud Console):
   - OAuth consent screen: pilih *External*, isi nama aplikasi dan email dukungan.
   - Credentials, lalu *Create OAuth client ID*: pilih *Web application*.
   - Authorized redirect URI: `https://kviohiashxmphguthyhv.supabase.co/auth/v1/callback`.
3. **Supabase, Authentication**:
   - Providers, lalu Google: aktifkan, tempel Client ID dan Client Secret.
   - URL Configuration: *Site URL* dan *Redirect URLs* = alamat GitHub Pages, mis. `https://<user>.github.io/pelasty-keuangan/`.
4. **config.js**: sudah terisi.
5. **GitHub Pages**: unggah folder ini ke repo, lalu Settings, Pages, *Deploy from branch* `main` / root.
6. Login sebagai admin, buka tab **Anggota**, lalu tambahkan email Google pengurus beserta perannya.

## Alur persetujuan

| Peran | Siapa | Hak |
|---|---|---|
| Bendahara (admin) | bkusuma82@gmail.com | Input (langsung disetujui), menyetujui/menolak/membatalkan persetujuan, kelola anggota |
| Penginput | anggota yang ditunjuk | Input & perbaiki data; masuk laporan setelah disetujui bendahara |
| Mengetahui / pembaca | Ketua, pengurus lain | Membaca laporan dan memantau data yang menunggu persetujuan |

Data yang ditolak tampil dengan alasan penolakan; penginput memperbaikinya lalu data otomatis kembali "Menunggu".
Aturan ini ditegakkan di database, bukan hanya di tampilan.
