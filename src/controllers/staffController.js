// src/controllers/staffController.js
const { Staff, Usuario } = require('../models/asociaciones');
const esIdValido = require('../utils/validarIdNumerico');
const { validarFechaNacimiento } = require('../utils/validadorFechaNacimiento');

// ==========================================
// 📌 MÉTODOS DEL CONTROLADOR DE STAFF
// ==========================================

// 1. GET /staff (Obtener todo el personal registrado, incluyendo su cuenta de usuario)
const obtenerStaff = async (req, res) => {
    try {
        const personal = await Staff.findAll({
            include: [{
                model: Usuario,
                as: 'usuario',
                attributes: ['id', 'email', 'rol'] // Excluimos la contraseña por seguridad
            }]
        });
        return res.status(200).json(personal);
    } catch (error) {
        console.error('Error al obtener el personal:', error.message);
        return res.status(500).json({ error: 'Error interno del servidor al consultar el personal.' });
    }
};

// 2. GET /staff/barberos (Obtener SOLO el personal que atiende turnos)
const obtenerBarberos = async (req, res) => {
    try {
        const barberos = await Staff.findAll({
            where: { es_barbero: true },
            include: [{
                model: Usuario,
                as: 'usuario',
                attributes: ['id', 'email']
            }]
        });
        return res.status(200).json(barberos);
    } catch (error) {
        console.error('Error al obtener barberos:', error.message);
        return res.status(500).json({ error: 'Error interno del servidor al consultar barberos.' });
    }
};

// 3. GET /staff/:id (Obtener un miembro del staff por su ID)
const obtenerStaffPorId = async (req, res) => {
    try {
        // req.idNumerico viene inyectado desde el middleware validarId
        const { idNumerico } = req;

        const miembro = await Staff.findByPk(idNumerico, {
            include: [{
                model: Usuario,
                as: 'usuario',
                attributes: ['id', 'email', 'rol']
            }]
        });

        if (!miembro) {
            return res.status(404).json({ error: 'El miembro del staff solicitado no existe.' });
        }

        return res.status(200).json(miembro);
    } catch (error) {
        console.error('Error al obtener miembro del staff:', error.message);
        return res.status(500).json({ error: 'Error interno al consultar el perfil del staff.' });
    }
};

// 4. POST /staff (Crear un nuevo perfil de staff y asociarlo a un usuario existente)
const crearStaff = async (req, res) => {
    try {
        const {
            nombre_completo,
            telefono,
            dni,
            legajo,
            fecha_nacimiento,
            especialidad,
            usuario_id,
            es_barbero,
            es_cajero,
            es_admin
        } = req.body;

        // Validaciones de campos obligatorios
        if (!nombre_completo || !dni || !legajo || !usuario_id) {
            return res.status(400).json({
                error: 'Los campos nombre_completo, dni, legajo y usuario_id son obligatorios.'
            });
        }

        if (!esIdValido(usuario_id)) {
            return res.status(400).json({ error: 'El usuario_id provisto no es un ID válido.' });
        }

        //  Validar fecha obligatoria
        if (!fecha_nacimiento) {
            return res.status(400).json({ error: 'La fecha de nacimiento es obligatoria.' });
        }
        const validacionFecha = validarFechaNacimiento(fecha_nacimiento);
        if (!validacionFecha.valido) {
            return res.status(400).json({ error: validacionFecha.error });
        }

        // Verificamos si la cuenta de usuario existe
        const usuarioExiste = await Usuario.findByPk(usuario_id);
        if (!usuarioExiste) {
            return res.status(404).json({ error: 'La cuenta de usuario especificada no existe.' });
        }

        // Creamos el perfil de staff
        const nuevoStaff = await Staff.create({
            nombre_completo: nombre_completo.trim(),
            telefono: telefono ? telefono.trim() : null,
            dni: dni.trim(),
            legajo: legajo.trim(),
            fecha_nacimiento,
            especialidad: especialidad ? especialidad.trim() : null,
            usuario_id,
            es_barbero: es_barbero || false,
            es_cajero: es_cajero || false,
            es_admin: es_admin || false,
            creado_por_id: req.usuarioAuth ? req.usuarioAuth.id : null // Si hay usuario autenticado en sesión
        });

        // 📌 Forzar a Sequelize a leerlo de la DB con las reglas de fecha configuradas
        await nuevoStaff.reload();

        return res.status(201).json({
            mensaje: 'Perfil de staff creado con éxito.',
            staff: nuevoStaff
        });
    } catch (error) {
        console.error('Error al crear perfil de staff:', error.message);

        // Captura de errores de duplicados (DNI, legajo o usuario_id único)
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({
                error: 'El DNI, Legajo o usuario_id ya se encuentran registrados en el sistema.'
            });
        }
        return res.status(500).json({ error: 'Error interno del servidor al registrar el perfil de staff.' });
    }
};

// 5. PUT /staff/:id (Actualizar datos o roles de un miembro del staff)
const actualizarStaff = async (req, res) => {
    try {
        const { idNumerico } = req;
        const {
            nombre_completo,
            telefono,
            dni,
            legajo,
            fecha_nacimiento,
            especialidad,
            es_barbero,
            es_cajero,
            es_admin
        } = req.body;

        const miembroStaff = await Staff.findByPk(idNumerico);
        if (!miembroStaff) {
            return res.status(404).json({ error: 'El miembro del staff a actualizar no existe.' });
        }

        // Validación modularizada de Fecha de Nacimiento si viene en el body
        if (fecha_nacimiento !== undefined) {
            // Como en el modelo es NOT NULL, si la envían no puede ser null ni string vacío
            if (fecha_nacimiento === null || fecha_nacimiento === '') {
                return res.status(400).json({
                    error: 'La fecha de nacimiento no puede ser nula ni estar vacía.'
                });
            }

            const validacionFecha = validarFechaNacimiento(fecha_nacimiento);
            if (!validacionFecha.valido) {
                return res.status(400).json({ error: validacionFecha.error });
            }
        }

        // Actualizamos los campos recibidos
        // Asignación de cambios seguros

        if (nombre_completo !== undefined) {
            if (!nombre_completo || nombre_completo.trim() === '') {
                return res.status(400).json({ error: 'El nombre completo no puede quedar vacío.' });
            }
            miembroStaff.nombre_completo = nombre_completo.trim();
        }

        if (dni !== undefined) {
            if (!dni || dni.trim() === '') return res.status(400).json({ error: 'El DNI no puede quedar vacío.' });
            miembroStaff.dni = dni.trim();
        }
        if (legajo !== undefined) {
            if (!legajo || legajo.trim() === '') return res.status(400).json({ error: 'El legajo no puede quedar vacío.' });
            miembroStaff.legajo = legajo.trim();
        }
        miembroStaff.telefono = telefono !== undefined ? (telefono ? telefono.trim() : null) : miembroStaff.telefono;
        miembroStaff.especialidad = especialidad !== undefined ? (especialidad ? especialidad.trim() : null) : miembroStaff.especialidad;
        miembroStaff.fecha_nacimiento = fecha_nacimiento ?? miembroStaff.fecha_nacimiento;

        miembroStaff.es_barbero = es_barbero ?? miembroStaff.es_barbero;
        miembroStaff.es_cajero = es_cajero ?? miembroStaff.es_cajero;
        miembroStaff.es_admin = es_admin ?? miembroStaff.es_admin;

        miembroStaff.modificado_por_id = req.usuarioAuth ? req.usuarioAuth.id : null;

        await miembroStaff.save();

        // 📌 Forzar a Sequelize a leerlo de la DB con las reglas de fecha configuradas
        await miembroStaff.reload();

        return res.status(200).json({
            mensaje: `Perfil de staff con ID ${idNumerico} actualizado con éxito.`,
            staff: miembroStaff
        });
    } catch (error) {
        console.error('Error al actualizar staff:', error.message);
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(400).json({ error: 'El DNI o Legajo provisto ya se encuentra registrado por otro miembro.' });
        }
        return res.status(500).json({ error: 'Error interno al actualizar los datos del perfil de staff.' });
    }
};

// 6. DELETE /staff/:id (Eliminar perfil de staff)
const eliminarStaff = async (req, res) => {
    try {
        const { idNumerico } = req;

        const miembro = await Staff.findByPk(idNumerico, {
            include: [{
                model: Usuario,
                as: 'usuario',
                attributes: ['id', 'email', 'rol']
            }]
        });

        if (!miembro) {
            return res.status(404).json({ error: 'El miembro del staff no existe.' });
        }

        const datosMiembro = miembro.toJSON(); // Clonamos la información limpia
        await miembro.destroy();

        return res.status(200).json({
            mensaje: 'Perfil de staff eliminado correctamente.',
            miembro: datosMiembro
        });

    } catch (error) {
        console.error('Error al eliminar staff:', error.message);
        return res.status(500).json({ error: 'Error interno al intentar eliminar el registro de staff.' });
    }
};

module.exports = {
    obtenerStaff,
    obtenerBarberos,
    obtenerStaffPorId,
    crearStaff,
    actualizarStaff,
    eliminarStaff
};