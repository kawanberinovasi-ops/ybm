# Website Yayasan Berdaya Mengabdi

Website statis untuk **berdayamengabdi.org** (6 halaman: Beranda, Tentang Kami, Our Team, Program, Berita & Kegiatan, Kontak).

- Tanpa build step: cukup HTML, CSS di tiap halaman, dan `assets/site.js` untuk interaksi (slider, tab bidang, filter program, galeri, popup & formulir WhatsApp).
- Foto, logo, dan video ada di `assets/`.
- Formulir kolaborasi di halaman Kontak meneruskan isian ke WhatsApp yayasan (0851-1146-0080).

## Deploy
Di-host lewat **GitHub Pages** dari branch `main` (root).

Untuk memakai domain `berdayamengabdi.org`:
1. Settings → Pages → Custom domain: `berdayamengabdi.org` (GitHub akan membuat file `CNAME`).
2. Di DNS Hostinger, arahkan:
   - `A` @ → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` www → `kawanberinovasi-ops.github.io`
3. Setelah DNS aktif, centang **Enforce HTTPS**.
