// src/routes/staffRoutes.js
const express = require('express');
const router = express.Router();
const validarId = require('../middlewares/validarId')

const {
    obtenerStaff,
    obtenerBarberos,
    obtenerStaffPorId,
    crearStaff,
    actualizarStaff,
    eliminarStaff
} = require('../controllers/staffController');

// Rutas de consulta general
router.get('/', obtenerStaff);
router.get('/barberos', obtenerBarberos);
router.get('/:id', validarId, obtenerStaffPorId);

// Rutas de administración
router.post('/', crearStaff);
router.put('/:id', validarId, actualizarStaff);
router.delete('/:id', validarId, eliminarStaff);

module.exports = router;