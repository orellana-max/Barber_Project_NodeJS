// src/routes/clientesRoutes.js
const express = require('express');
const router = express.Router();
const clientesController = require('../controllers/clientesController');
const validarId = require('../middlewares/validarId');

router.get('/', clientesController.obtenerClientes);
router.get('/:id', validarId, clientesController.obtenerClientePorId);
router.post('/', clientesController.crearCliente);
// router.put('/:id', validarId, clientesController.actualizarCliente);
// router.delete('/:id', validarId, clientesController.eliminarCliente);

module.exports = router;

