// src/controllers/clientesController.js
const { Cliente, Usuario } = require('../models/asociaciones');
const esIdValido = require('../utils/validarIdNumerico');

// GET /clientes - Listar todos los clientes
const obtenerClientes = async (req, res) => {
    try {
        const clientes = await Cliente.findAll({
            include: [
                { model: Usuario, as: 'usuario', attributes: ['id', 'email', 'rol'] }
            ],
            order: [['apellido', 'ASC'], ['nombre', 'ASC']]
        });
        return res.status(200).json(clientes);
    } catch (error) {
        console.error('Error al obtener clientes:', error);
        return res.status(500).json({ error: 'Error interno al consultar clientes.' });
    }
};

// GET /clientes/:id - Obtener un cliente por ID
const obtenerClientePorId = async (req, res) => {
    const id = req.idNumerico;
    try {
        const cliente = await Cliente.findByPk(id, {
            include: [
                {
                    model: Usuario,
                    as: 'usuario',
                    attributes: ['id', 'email', 'rol']
                }
            ]
        });

        if (!cliente) {
            return res.status(404).json({ error: `No se encontró ningún cliente con el ID ${id}.` });
        }

        return res.status(200).json(cliente);
    } catch (error) {
        console.error('Error al obtener cliente por ID:', error);
        return res.status(500).json({ error: 'Error interno al consultar cliente.' });
    }
};

// POST /clientes - Crear un nuevo cliente (desde panel o atención presencial)
const crearCliente = async (req, res) => {
    try {
        const { nombre, apellido, telefono, usuario_id } = req.body;

        const nombreLimpio = nombre ? nombre.trim() : '';
        const apellidoLimpio = apellido ? apellido.trim() : '';

        if (!nombreLimpio || !apellidoLimpio) {
            return res.status(400).json({ error: 'El nombre y apellido son obligatorios.' });
        }

        const nuevoCliente = await Cliente.create({
            nombre: nombreLimpio,
            apellido: apellidoLimpio,
            telefono: telefono ? telefono.trim() : null,
            usuario_id: usuario_id || null
        });

        return res.status(201).json({
            mensaje: 'Cliente registrado con éxito.',
            cliente: nuevoCliente
        });
    } catch (error) {
        console.error('Error al crear cliente:', error);
        return res.status(500).json({ error: 'Error interno al registrar cliente.' });
    }
};

module.exports = {
    obtenerClientes,
    obtenerClientePorId,
    crearCliente
};

