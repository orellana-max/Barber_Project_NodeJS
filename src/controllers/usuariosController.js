// src/controllers/usuariosController.js
const { Usuario } = require('../models/asociaciones');
const esIdValido = require('../utils/validarIdNumerico');
const bcrypt = require('bcryptjs'); // O require('bcryptjs') según la librería instalada

// ==========================================
// 📌 MÉTODOS DEL CONTROLADOR DE USUARIOS
// ==========================================

// 1. GET /usuarios - Obtener todos los usuarios (sin exponer contraseñas)
const obtenerUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.findAll({
            attributes: ['id', 'email', 'rol', 'createdAt', 'updatedAt']
        });
        return res.status(200).json(usuarios);
    } catch (error) {
        console.error('Error al obtener usuarios:', error.message);
        return res.status(500).json({ error: 'Error interno del servidor al consultar usuarios.' });
    }
};

// 2. GET /usuarios/:id - Obtener un usuario por su ID
const obtenerUsuarioPorId = async (req, res) => {
    try {
        const { idNumerico } = req;
        const usuario = await Usuario.findByPk(idNumerico, {
            attributes: ['id', 'email', 'rol', 'createdAt', 'updatedAt']
        });

        if (!usuario) {
            return res.status(404).json({ error: 'Usuario no encontrado.' });
        }

        return res.status(200).json(usuario);
    } catch (error) {
        console.error('Error al obtener usuario por ID:', error.message);
        return res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

// 3. POST /usuarios - Registrar un nuevo usuario con contraseña encriptada
const crearUsuario = async (req, res) => {
    try {
        const { email, password, rol } = req.body;
        console.log('Datos recibidos para crear usuario:', req.body); // Debugging logcr
        if (!email || !password) {
            return res.status(400).json({ error: 'El email y la contraseña son obligatorios.' });
        }

        // Hasheamos la contraseña antes de guardar
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);

        const nuevoUsuario = await Usuario.create({
            email: email.toLowerCase().trim(),
            password_hash,
            rol: rol || 'cliente' // Valor por defecto si no se especifica
        });

        return res.status(201).json({
            mensaje: 'Usuario creado con éxito.',
            usuario: {
                id: nuevoUsuario.id,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol,
                createdAt: nuevoUsuario.createdAt,
                updatedAt: nuevoUsuario.updatedAt
            }
        });
    } catch (error) {
        console.error('Error al crear usuario:', error.message);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'El email ya se encuentra registrado.' });
        }

        return res.status(500).json({ error: 'Error interno al registrar el usuario.' });
    }
};

// 4. PUT /usuarios/:id - Actualizar datos del usuario (Email, Rol o Contraseña)
const actualizarUsuario = async (req, res) => {
    try {
        // Validación de resguardo si req.body viene undefined por mal Content-Type
        if (!req.body) {
            return res.status(400).json({ error: 'El cuerpo de la petición (body) no fue provisto o no es un JSON válido.' });
        }
        const { idNumerico } = req;
        const { email, password, rol } = req.body;

        const usuario = await Usuario.findByPk(idNumerico);
        if (!usuario) {
            return res.status(404).json({ error: 'El usuario a actualizar no existe.' });
        }

        // Preparamos el objeto con los datos a actualizar
        const datosActualizados = {};

        if (email !== undefined) {
            if (email.trim() === '') {
                return res.status(400).json({ error: 'El email no puede quedar vacío.' });
            }
            datosActualizados.email = email.toLowerCase().trim();
        }

        if (rol !== undefined) {
            datosActualizados.rol = rol;
        }

        // Si envían una nueva contraseña, la encriptamos nuevamente
        if (password !== undefined && password !== '') {
            const saltRounds = 10;
            datosActualizados.password_hash = await bcrypt.hash(password, saltRounds);
        }

        await usuario.update(datosActualizados);

        return res.status(200).json({
            mensaje: `Usuario con ID ${idNumerico} actualizado con éxito.`,
            usuario: {
                id: usuario.id,
                email: usuario.email,
                rol: usuario.rol
            }
        });
    } catch (error) {
        console.error('Error al actualizar usuario:', error.message);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'El email provisto ya está en uso por otro usuario.' });
        }

        return res.status(500).json({ error: 'Error interno del servidor al actualizar usuario.' });
    }
};

// 5. DELETE /usuarios/:id - Eliminar una cuenta de usuario
const eliminarUsuario = async (req, res) => {
    try {
        const { idNumerico } = req;

        // 1. Verificamos si existe en la tabla Staff
        const tieneStaffAsociado = await Staff.findOne({ where: { usuario_id: idNumerico } });
        if (tieneStaffAsociado) {
            return res.status(400).json({
                error: 'No se puede eliminar el usuario porque tiene un perfil de Staff asociado. Elimine primero el perfil de staff o délo de baja.'
            });
        }

        // 2. Si no tiene staff asociado, procedemos al borrado
        const usuario = await Usuario.findByPk(idNumerico);
        if (!usuario) {
            return res.status(404).json({ error: 'El usuario a eliminar no existe.' });
        }

        const usuarioEliminado = {
            id: usuario.id,
            email: usuario.email,
            rol: usuario.rol
        }
        await usuario.destroy();

        return res.status(200).json({
            mensaje: `Usuario con ID ${idNumerico} eliminado correctamente.`,
            usuario: usuarioEliminado
        });
    } catch (error) {
        console.error('Error al eliminar usuario:', error.message);
        return res.status(500).json({ error: 'Error interno del servidor al intentar eliminar el usuario.' });
    }
};

module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
};