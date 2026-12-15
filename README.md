# Yemek Tarifi Platformu (Backend)

Node.js, Express, Sequelize (MySQL), Redis cache-aside ve JWT kimlik dogrulamasi ile gelistirilmis yemek tarifi platformu backend servisi.

## Teknolojiler
- **Runtime & Framework:** Node.js, Express
- **Veritabani & ORM:** MySQL, Sequelize
- **Onbellek:** Redis
- **Kimlik Dogrulama:** JWT (Bearer Token)
- **Test:** Jest, Supertest

## Servislerin Baslatilmasi (WSL)
```bash
wsl -u root -- sh -c "service mysql start && service redis-server start"

## G?n 3 ?zellikleri
- Tarif ve malzeme listelerinde `q`, `category`, `limit` ve `page` sorgu parametreleri eklendi.
- `sanitizePlainText` ile metin girdileri temizlenip XSS riski azalt?ld?.

- **Day 4:** Added sanitizePlainText cleanup on recipe creation and commentCount / averageRating metadata on GET /api/recipes/:id, verified with Jest integration tests.
