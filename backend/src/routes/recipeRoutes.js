const express = require('express');
const { body } = require('express-validator');
const {
  listRecipes,
  getPopularRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addComment,
} = require('../controllers/recipeController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.get('/', listRecipes);
router.get('/popular', getPopularRecipes);
router.get('/:id', getRecipeById);

router.post(
  '/',
  authenticate,
  [
    body('title').trim().notEmpty().withMessage('Tarif basligi zorunludur.'),
    body('description').trim().notEmpty().withMessage('Tarif aciklamasi zorunludur.'),
    body('instructions').trim().notEmpty().withMessage('Hazirlanis adimlari zorunludur.'),
    body('prepTimeMinutes').optional().isInt({ min: 1, max: 1440 }),
    body('category').optional().trim().notEmpty(),
    validateRequest,
  ],
  createRecipe
);

router.put(
  '/:id',
  authenticate,
  [
    body('title').optional().trim().notEmpty(),
    body('description').optional().trim().notEmpty(),
    body('instructions').optional().trim().notEmpty(),
    body('prepTimeMinutes').optional().isInt({ min: 1, max: 1440 }),
    body('category').optional().trim().notEmpty(),
    validateRequest,
  ],
  updateRecipe
);

router.delete('/:id', authenticate, deleteRecipe);

router.post(
  '/:id/comments',
  authenticate,
  [
    body('body').trim().notEmpty().withMessage('Yorum metni zorunludur.'),
    body('rating').optional().isInt({ min: 1, max: 5 }),
    validateRequest,
  ],
  addComment
);

module.exports = router;
