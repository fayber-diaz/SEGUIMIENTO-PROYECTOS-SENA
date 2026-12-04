const express = require('express');
const router = express.Router();
const { generarHistoria, generarReporte } = require('../controllers/iaController');

router.post('/historia', generarHistoria);
router.post('/reporte', generarReporte);

module.exports = router;