const express = require('express');
const { body } = require('express-validator');
const { register, login, profile } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');

const router = express.Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Ad soyad zorunludur.'),
    body('email').isEmail().withMessage('Gecerli bir e-posta giriniz.'),
    body('password').isLength({ min: 6 }).withMessage('Sifre en az 6 karakter olmalidir.'),
    validateRequest,
  ],
  register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Gecerli bir e-posta giriniz.'),
    body('password').notEmpty().withMessage('Sifre zorunludur.'),
    validateRequest,
  ],
  login
);

router.get('/profile', authenticate, profile);

module.exports = router;
