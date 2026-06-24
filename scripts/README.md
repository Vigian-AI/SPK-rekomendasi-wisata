# Google Maps Destination Scraper

Script Python untuk mengambil data destinasi wisata dari Google Places API dan menghasilkan SQL INSERT yang kompatibel dengan `server/src/config/seed.sql`.

## Persyaratan

1. Python 3.8+
2. Google Places API Key (dari https://console.cloud.google.com/apis/credentials)
3. Places API harus di-enable untuk project Anda

## Instalasi

```bash
pip install -r scripts/requirements.txt
```

## Penggunaan

### Dengan API Key (Rekomendasi)

```bash
# Windows PowerShell
$env:GOOGLE_API_KEY="YOUR_API_KEY"
python scripts/scrape_destinations.py
```

```bash
# Linux/Mac
export GOOGLE_API_KEY="YOUR_API_KEY"
python scripts/scrape_destinations.py
```

Output: `generated_destinations.sql`

### Tanpa API Key

Jika tidak ada API key, script akan menampilkan template output yang bisa Anda sesuaikan manual.

## Output Format

SQL INSERT mengikuti schema di seed.sql:
- `destination_name` - Nama destinasi
- `description` - Deskripsi/alamat
- `longlat` - Koordinat format "-7.68,109.25"
- `image` - URL gambar (gunakan placeholder default)
- `category` - pantai|alam|religi|edukasi|kuliner|sejarah|keluarga
- `rating` - Rating 0-5
- `harga_tiket` - Harga tiket (dari price_level API)
- `jumlah_pengunjung` - Dari user_ratings_total