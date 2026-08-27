// src/controllers/turnosController.js
const { Op } = require('sequelize');
const { Turno, Staff, Servicio, Cliente } = require('../models/asociaciones');
const esIdValido = require('../utils/validarIdNumerico');
const { validarFechaTurno } = require('../utils/validadorFecha');

//----------------------------------//
// --- MÉTODOS DEL CONTROLADOR ---  //
//----------------------------------//

// GET /turnos - Obtener todos los turnos con sus relaciones (con soporte de filtros ?barbero_id=X o ?cliente_id=Y)
const obtenerTurnos = async (req, res) => {
    try {
        const { barbero_id, cliente_id } = req.query;
        const where = {};

        if (barbero_id && esIdValido(barbero_id)) {
            where.barbero_id = parseInt(barbero_id);
        }

        if (cliente_id && esIdValido(cliente_id)) {
            where.cliente_id = parseInt(cliente_id);
        }

        const listaTurnos = await Turno.findAll({
            where,
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' },
                { model: Cliente, as: 'cliente' }
            ],
            order: [['fecha_hora', 'ASC']]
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
                { model: Servicio, as: 'servicio' },
                { model: Cliente, as: 'cliente' }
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
    const { cliente_id, fecha_hora, barbero_id, servicio_id } = req.body;

    // Validaciones de formato iniciales
    if (!esIdValido(cliente_id)) {
        return res.status(400).json({ error: 'Se requiere un ID de cliente válido.' });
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

    const clienteIdNum = Number(cliente_id);
    const barberoIdNum = Number(barbero_id);
    const servicioIdNum = Number(servicio_id);

    try {
        // 1. Validar que el cliente exista
        const clienteValido = await Cliente.findByPk(clienteIdNum);
        if (!clienteValido) {
            return res.status(404).json({
                error: 'El cliente seleccionado no existe en el sistema.'
            });
        }

        // 2. Validar que el staff exista Y sea barbero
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

        // 3. Validar que el servicio exista
        const servicioValido = await Servicio.findByPk(servicioIdNum);
        if (!servicioValido) {
            return res.status(404).json({
                error: 'El servicio seleccionado no existe en el sistema.'
            });
        }

        // 4. Validación de solapamientos (Barbero u Ocupación de Cliente)
        const conflicto = await Turno.findOne({
            where: {
                fecha_hora,
                [Op.or]: [
                    { barbero_id: barberoIdNum },
                    { cliente_id: clienteIdNum }
                ]
            }
        });

        if (conflicto) {
            if (conflicto.barbero_id === barberoIdNum) {
                return res.status(409).json({
                    error: 'El barbero ya tiene un turno asignado para esta fecha y hora.'
                });
            }

            if (conflicto.cliente_id === clienteIdNum) {
                return res.status(409).json({
                    error: 'El cliente ya tiene un turno asignado para esta fecha y hora.'
                });
            }
        }

        // 5. Crear el registro
        const nuevoTurno = await Turno.create({
            cliente_id: clienteIdNum,
            fecha_hora,
            barbero_id: barberoIdNum,
            servicio_id: servicioIdNum
        });

        // 6. Cargar relaciones asociadas para la respuesta
        await nuevoTurno.reload({
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' },
                { model: Cliente, as: 'cliente' }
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
    const { cliente_id, fecha_hora, barbero_id, servicio_id } = req.body;

    if (cliente_id !== undefined && !esIdValido(cliente_id)) {
        return res.status(400).json({ error: 'El ID de cliente provisto no es válido.' });
    }

    if (barbero_id !== undefined && !esIdValido(barbero_id)) {
        return res.status(400).json({ error: 'El ID de barbero provisto no es válido.' });
    }

    if (servicio_id !== undefined && !esIdValido(servicio_id)) {
        return res.status(400).json({ error: 'El ID de servicio provisto no es válido.' });
    }

    const clienteIdNum = cliente_id !== undefined ? Number(cliente_id) : undefined;
    const barberoIdNum = barbero_id !== undefined ? Number(barbero_id) : undefined;
    const servicioIdNum = servicio_id !== undefined ? Number(servicio_id) : undefined;

    try {
        const turno = await Turno.findByPk(id);
        if (!turno) {
            return res.status(404).json({ error: `No se encontró ningún turno con el ID ${id} para actualizar.` });
        }

        // 1. Validar cliente si se intentó cambiar
        if (clienteIdNum !== undefined) {
            const clienteValido = await Cliente.findByPk(clienteIdNum);
            if (!clienteValido) {
                return res.status(404).json({
                    error: 'El cliente seleccionado no existe en el sistema.'
                });
            }
        }

        // 2. Validar barbero si se intentó cambiar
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

        // 3. Validar servicio si se intentó cambiar
        if (servicioIdNum !== undefined) {
            const servicioValido = await Servicio.findByPk(servicioIdNum);
            if (!servicioValido) {
                return res.status(404).json({
                    error: 'El servicio seleccionado no existe en el sistema.'
                });
            }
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
        const clienteAValidar = clienteIdNum ?? turno.cliente_id;

        // 4. Validar solapamientos
        if (fecha_hora !== undefined || barbero_id !== undefined || cliente_id !== undefined) {
            const conflicto = await Turno.findOne({
                where: {
                    fecha_hora: fechaAValidar,
                    id: { [Op.ne]: id },
                    [Op.or]: [
                        { barbero_id: barberoAValidar },
                        { cliente_id: clienteAValidar }
                    ]
                }
            });

            if (conflicto) {
                if (conflicto.barbero_id === barberoAValidar) {
                    return res.status(409).json({
                        error: 'El barbero ya tiene un turno asignado para esa fecha y hora.'
                    });
                }
                if (conflicto.cliente_id === clienteAValidar) {
                    return res.status(409).json({
                        error: 'El cliente ya tiene un turno asignado para esa fecha y hora.'
                    });
                }
            }
        }

        // 5. Actualizar y guardar
        turno.cliente_id = clienteIdNum ?? turno.cliente_id;
        turno.fecha_hora = fecha_hora ?? turno.fecha_hora;
        turno.barbero_id = barberoIdNum ?? turno.barbero_id;
        turno.servicio_id = servicioIdNum ?? turno.servicio_id;

        await turno.save();

        // 6. Recargar relaciones para respuesta
        await turno.reload({
            include: [
                { model: Staff, as: 'barbero' },
                { model: Servicio, as: 'servicio' },
                { model: Cliente, as: 'cliente' }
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
                { model: Servicio, as: 'servicio' },
                { model: Cliente, as: 'cliente' }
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