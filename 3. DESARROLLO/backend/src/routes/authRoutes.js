const express = require('express');
const router = express.Router();
const {
    register,
    login,
    updateProfile,
    forgotPassword,
    resetPassword
} = require('../controllers/authController');

// Rutas para /api/auth
router.post('/register', register);
router.post('/login', login);
router.put('/perfil', updateProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

module.exports = router;