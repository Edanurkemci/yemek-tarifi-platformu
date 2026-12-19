const express = require('express');
const { body } = require('express-validator');
const { listIngredients, createIngredient } = require('../controllers/ingredientController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.get('/', listIngredients);
router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  [
    body('name').trim().notEmpty().withMessage('Malzeme adi zorunludur.'),
    body('defaultUnit').optional().trim().notEmpty(),
    validateRequest,
  ],
  createIngredient
);

module.exports = router;
