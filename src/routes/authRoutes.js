// src/routes/authRoutes.js
const express = require('express');
const router = express.Router();
const validarId = require('../middlewares/validarId');

const {
    login
} = require('../controllers/authController');


router.post('/', login);


module.exports = router;