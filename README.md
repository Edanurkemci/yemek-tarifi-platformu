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
