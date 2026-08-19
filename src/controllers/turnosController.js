// src/controllers/turnosController.js
const { Op } = require('sequelize');
const { Turno, Staff, Servicio } = require('../models/asociaciones');
const esIdValido = require('../utils/validarIdNumerico');
const { validarFechaTurno } = require('../utils/validadorFecha');

//----------------------------------//
// --- MÉTODOS DEL CONTROLADOR ---  //
//----------------------------------//

// GET /turnos - Obtener todos los turnos con sus relaciones
const obtenerTurnos = async (req, res) => {
    try {
        const listaTurnos = await Turno.findAll({
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' }
            ]
        });
        res.json(listaTurnos);
    } catch (error) {
        console.error('Error al obtener turnos en el controlador:', error);
        res.status(500).json({ error: 'Error al consultar la base de datos' });
    }
};

// GET /turnos/:id - Obtener un único turno por ID
const obtenerTurnoPorId = async (req, res) => {
    const id = req.idNumerico;

    try {
        const turno = await Turno.findByPk(id, {
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' }
            ]
        });

        if (!turno) {
            return res.status(404).json({ error: `No se encontró ningún turno con el ID ${id}.` });
        }

        res.json(turno);
    } catch (error) {
        console.error('Error al obtener el turno por ID:', error);
        res.status(500).json({ error: 'Error interno del servidor al consultar el turno.' });
    }
};

// POST /turnos - Registrar un nuevo turno
const crearTurno = async (req, res) => {
    const { cliente, fecha_hora, barbero_id, servicio_id } = req.body;

    // Saneamiento de entrada
    const clienteLimpio = cliente ? cliente.trim() : '';

    // Validaciones de formato iniciales
    if (!clienteLimpio) {
        return res.status(400).json({ error: 'El nombre del cliente es obligatorio y no puede estar vacío.' });
    }

    const validacionFecha = validarFechaTurno(fecha_hora);
    if (!validacionFecha.valido) {
        return res.status(400).json({ error: validacionFecha.error });
    }

    if (!esIdValido(barbero_id)) {
        return res.status(400).json({ error: 'Se requiere un ID de barbero válido.' });
    }

    if (!esIdValido(servicio_id)) {
        return res.status(400).json({ error: 'Se requiere un ID de servicio válido.' });
    }

    const barberoIdNum = Number(barbero_id);
    const servicioIdNum = Number(servicio_id);

    try {
        // 1. Validar que el staff exista Y sea barbero
        const barberoValido = await Staff.findOne({
            where: {
                id: barberoIdNum,
                es_barbero: true
            }
        });

        if (!barberoValido) {
            return res.status(400).json({
                error: 'El ID provisto no pertenece a un barbero activo/válido.'
            });
        }

        // 2. Validar que el servicio exista
        const servicioValido = await Servicio.findByPk(servicioIdNum);
        if (!servicioValido) {
            return res.status(404).json({
                error: 'El servicio seleccionado no existe en el sistema.'
            });
        }

        // 3. Validación de solapamientos (Barbero u Ocupación de Cliente)
        const conflicto = await Turno.findOne({
            where: {
                fecha_hora,
                [Op.or]: [
                    { barbero_id: barberoIdNum },
                    { cliente: clienteLimpio }
                ]
            }
        });

        if (conflicto) {
            if (conflicto.barbero_id === barberoIdNum) {
                return res.status(409).json({
                    error: 'El barbero ya tiene un turno asignado para esta fecha y hora.'
                });
            }

            if (conflicto.cliente === clienteLimpio) {
                return res.status(409).json({
                    error: 'El cliente ya tiene un turno asignado para esta fecha y hora.'
                });
            }
        }

        // 4. Crear el registro
        const nuevoTurno = await Turno.create({
            cliente: clienteLimpio,
            fecha_hora,
            barbero_id: barberoIdNum,
            servicio_id: servicioIdNum
        });

        // 5. Cargar relaciones asociadas para la respuesta
        await nuevoTurno.reload({
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' }
            ]
        });

        res.status(201).json({
            mensaje: `¡Turno agendado con éxito! para ${fecha_hora}`,
            turno: nuevoTurno.toJSON()
        });

    } catch (error) {
        console.error('Error al crear el turno:', error);
        res.status(500).json({ error: 'Error interno del servidor al registrar el turno.' });
    }
};

// PUT /turnos/:id - Actualizar turno
const actualizarTurno = async (req, res) => {
    const id = req.idNumerico;
    const { cliente, fecha_hora, barbero_id, servicio_id } = req.body;

    if (barbero_id !== undefined && !esIdValido(barbero_id)) {
        return res.status(400).json({ error: 'El ID de barbero provisto no es válido.' });
    }

    if (servicio_id !== undefined && !esIdValido(servicio_id)) {
        return res.status(400).json({ error: 'El ID de servicio provisto no es válido.' });
    }

    const barberoIdNum = barbero_id !== undefined ? Number(barbero_id) : undefined;
    const servicioIdNum = servicio_id !== undefined ? Number(servicio_id) : undefined;

    try {
        const turno = await Turno.findByPk(id);
        if (!turno) {
            return res.status(404).json({ error: `No se encontró ningún turno con el ID ${id} para actualizar.` });
        }

        // 1. Validar barbero si se intentó cambiar
        if (barberoIdNum !== undefined) {
            const barberoValido = await Staff.findOne({
                where: {
                    id: barberoIdNum,
                    es_barbero: true
                }
            });

            if (!barberoValido) {
                return res.status(400).json({
                    error: 'El ID provisto no pertenece a un barbero activo/válido.'
                });
            }
        }

        // 2. Validar servicio si se intentó cambiar
        if (servicioIdNum !== undefined) {
            const servicioValido = await Servicio.findByPk(servicioIdNum);
            if (!servicioValido) {
                return res.status(404).json({
                    error: 'El servicio seleccionado no existe en el sistema.'
                });
            }
        }

        // Sanear el nombre del cliente si viene en el cuerpo
        const clienteLimpio = cliente !== undefined ? cliente.trim() : undefined;
        if (clienteLimpio !== undefined && clienteLimpio === '') {
            return res.status(400).json({ error: 'Para modificar el nombre del cliente, este no puede estar vacío.' });
        }

        // Validar fecha si viene en el cuerpo
        if (fecha_hora !== undefined) {
            const validacionFecha = validarFechaTurno(fecha_hora);
            if (!validacionFecha.valido) {
                return res.status(400).json({ error: validacionFecha.error });
            }
        }

        const barberoAValidar = barberoIdNum ?? turno.barbero_id;
        const fechaAValidar = fecha_hora ?? turno.fecha_hora;
        const clienteAValidar = clienteLimpio ?? turno.cliente;

        // 3. Validar solapamientos
        if (fecha_hora !== undefined || barbero_id !== undefined || cliente !== undefined) {
            const conflicto = await Turno.findOne({
                where: {
                    fecha_hora: fechaAValidar,
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        { barbero_id: barberoAValidar },
                        { cliente: clienteAValidar }
                    ]
                }
            });

            if (conflicto) {
                if (conflicto.barbero_id === barberoAValidar) {
                    return res.status(409).json({
                        error: 'El barbero ya tiene un turno asignado para esa fecha y hora.'
                    });
                }
                if (conflicto.cliente === clienteAValidar) {
                    return res.status(409).json({
                        error: 'El cliente ya tiene un turno asignado para esa fecha y hora.'
                    });
                }
            }
        }

        // 4. Actualizar y guardar
        turno.cliente = clienteLimpio ?? turno.cliente;
        turno.fecha_hora = fecha_hora ?? turno.fecha_hora;
        turno.barbero_id = barberoIdNum ?? turno.barbero_id;
        turno.servicio_id = servicioIdNum ?? turno.servicio_id;

        await turno.save();

        // 5. Recargar relaciones para respuesta
        await turno.reload({
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' }
            ]
        });

        res.json({
            mensaje: `¡Turno con ID ${id} actualizado con éxito!`,
            turno: turno.toJSON()
        });

    } catch (error) {
        console.error('Error al actualizar el turno:', error);
        res.status(500).json({ error: 'Error interno del servidor al intentar actualizar el turno.' });
    }
};

// DELETE /turnos/:id
const eliminarTurno = async (req, res) => {
    const id = req.idNumerico;

    try {
        const turno = await Turno.findByPk(id, {
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' }
            ]
        });

        if (!turno) {
            return res.status(404).json({ error: `No se encontró ningún turno con el ID ${id}.` });
        }

        const datosTurnoEliminado = turno.toJSON();
        await turno.destroy();

        res.json({
            mensaje: `¡Turno con ID ${id} cancelado con éxito!`,
            turno: datosTurnoEliminado
        });

    } catch (error) {
        console.error('Error al eliminar el turno:', error);
        res.status(500).json({ error: 'Error interno del servidor al intentar cancelar el turno.' });
    }
};

module.exports = {
    obtenerTurnoPorId,
    obtenerTurnos,
    crearTurno,
    actualizarTurno,
    eliminarTurno
};