function errorHandler(err, req, res, next) {
  console.error('API Error:', err);

  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ error: 'Bu kayit zaten mevcut.' });
  }

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ error: 'Veritabani kisitlama veya dogrulama hatasi.' });
  }

  const status = err.statusCode || 500;
  return res.status(status).json({
    error: status === 500 ? 'Sunucu ic hatasi olustu.' : err.message,
  });
}

module.exports = { errorHandler };
