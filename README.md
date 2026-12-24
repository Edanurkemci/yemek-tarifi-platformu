# Yemek Tarifi Platformu

Node.js/Express, Sequelize (MySQL), Redis ve React/Vite ile geliştirilmiş tam yığın yemek tarifi platformu.

## Özellikler

- Tarif listeleme, arama, kategori filtresi ve sayfalama
- En çok okunan tarifler ve favoriler (tarayıcıda saklanır)
- Tarif detayında adım adım anlatım ve malzeme miktarı çarpanı (½x, 2x, 3x)
- Kayıt / giriş (JWT), tarif ekleme, düzenleme, silme
- Yorum ve puanlama
- Telefona uyumlu tasarım

## Teknolojiler

- **Backend:** Node.js, Express, Sequelize ORM, MySQL, Redis (Cache-Aside), JWT kimlik doğrulama, Jest & Supertest
- **Frontend:** React, Vite, React Router
- **Güvenlik ve Kalite:** `sanitizePlainText` ile girdi temizleme, ORM parametreli sorgular, `.env` ve `node_modules/` hariç tutma

## Kurulum ve Çalıştırma

1. Depoyu klonlayın ve bağımlılıkları yükleyin:
   - `backend`: `npm install`
   - `frontend`: `npm install`
2. Ortam değişkenlerini hazırlayın:
   - `backend/.env.example` dosyasını `backend/.env` olarak kopyalayıp MySQL ve Redis bilgilerini girin.
   - `frontend/.env.example` dosyasını `frontend/.env` olarak kopyalayın (varsayılan API/port ayarlarını backend ile aynı tutun).
3. Veritabanı ve önbellek servislerini başlatın:
   - MySQL'de `backend/database/schema.sql` dosyasını çalıştırın.
   - Redis servisini ayağa kaldırın.
4. Uygulamayı başlatın:
   - Backend: `cd backend && npm start` (veya `npm run dev`)
   - Frontend: `cd frontend && npm run dev`

## Otomatik Testler

- Backend entegrasyon testleri: `cd backend && npm test`
- Frontend üretim derlemesi: `cd frontend && npm run build`

## Örnek Kullanıcı Bilgileri

`backend/.env` içine `SEED_PASSWORD=Ornek123!` yazıp `node src/seed.js` çalıştırın.

- Yönetici: `eda.sef@example.com` / `Ornek123!`
- Kullanıcı: `mert.gurme@example.com` / `Ornek123!`

## Fotoğraflar

Tarif fotoğraflarının çoğu Wikimedia Commons'tan alınmıştır. Bağlantılar `frontend/public/images/tarifler/KAYNAKLAR.txt` dosyasındadır.

## Yapay Zekâ Kullanım Açıklaması

Bu projenin geliştirme, test yazımı, hata ayıklama ve dokümantasyon süreçlerinde yapay zekâ destekli araçlardan yararlanılmıştır. Üretilen kod, testler ve yapılandırmalar yerel ortamda çalıştırılıp gözden geçirilerek doğrulanmıştır.

## Örnek Veri ve Sayfalama

- `backend/.env` içine `SEED_PASSWORD` yazıp `cd backend && node src/seed.js` komutunu çalıştırın.
- Sayfalama: `GET /api/recipes?page=1&limit=12`

## Deneme Verisi

Uygulamadaki yorum ve puanların bir kısmı deneme amaçlı örnek veridir, gerçek kullanıcı görüşü değildir.

## Ekran Görüntüleri

![liste](docs/screenshots/liste.png)

![detay](docs/screenshots/detay.png)

![giris](docs/screenshots/giris.png)

![kayit](docs/screenshots/kayit.png)

