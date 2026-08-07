// src/routes/usuariosRoutes.js
const express = require('express');
const router = express.Router();
const validarId = require('../middlewares/validarId');

const {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
} = require('../controllers/usuariosController');

router.get('/', obtenerUsuarios);
router.get('/:id', validarId, obtenerUsuarioPorId);
router.post('/', crearUsuario);
router.put('/:id', validarId, actualizarUsuario);
router.delete('/:id', validarId, eliminarUsuario);

module.exports = router;