const { Op } = require('sequelize');
const { Ingredient } = require('../models');
const { sanitizePlainText } = require('../utils/sanitize');

async function listIngredients(req, res, next) {
  try {
    const { q, limit } = req.query;
    const where = q && String(q).trim() ? { name: { [Op.like]: `%${String(q).trim()}%` } } : {};
    const lim = Number(limit);
    const items = await Ingredient.findAll({
      where,
      order: [['name', 'ASC']],
      ...(Number.isInteger(lim) && lim > 0 ? { limit: Math.min(lim, 100) } : {}),
    });
    return res.json({ ingredients: items });
  } catch (err) { return next(err); }
}

async function createIngredient(req, res, next) {
  try {
    const name = sanitizePlainText(req.body.name).trim();
    const existing = await Ingredient.findOne({ where: { name } });
    if (existing) return res.status(409).json({ error: 'Bu malzeme zaten mevcut.' });
    const ingredient = await Ingredient.create({
      name,
      defaultUnit: sanitizePlainText(req.body.defaultUnit || 'adet').trim() || 'adet',
    });
    return res.status(201).json({ ingredient });
  } catch (err) { return next(err); }
}

module.exports = { listIngredients, createIngredient };
