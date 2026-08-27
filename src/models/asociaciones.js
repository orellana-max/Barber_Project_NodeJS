//  src/models/asociaciones.js

const Usuario = require('./Usuario');
const Staff = require('./Staff');
const Cliente = require('./Cliente');
const Servicio = require('./Servicio');
const Turno = require('./Turno');

// ==========================================
// 🔗 DEFINICIÓN DE LAS RELACIONES (ASOCIACIONES)
// ==========================================

// === RELACIONES: USUARIO <-> STAFF ===

// Un perfil de staff pertenece a una cuenta de acceso
Staff.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario', onDelete: 'RESTRICT' });
Usuario.hasOne(Staff, { foreignKey: 'usuario_id', as: 'perfilStaff' });

// Auditoría: Quién creó el perfil de Staff (Solo Admins en la práctica)
Staff.belongsTo(Usuario, { foreignKey: 'creado_por_id', as: 'creador', onDelete: 'SET NULL' });
Usuario.hasMany(Staff, { foreignKey: 'creado_por_id', as: 'staffsCreados' });

// Auditoría: Quién modificó el perfil de Staff (Solo Admins en la práctica)
Staff.belongsTo(Usuario, { foreignKey: 'modificado_por_id', as: 'editor', onDelete: 'SET NULL' });
Usuario.hasMany(Staff, { foreignKey: 'modificado_por_id', as: 'staffsEditados' });

// === RELACIONES: USUARIO <-> CLIENTE ===

// Un perfil de cliente pertenece a una cuenta de acceso
Cliente.belongsTo(Usuario, { foreignKey: 'usuario_id', as: 'usuario', onDelete: 'SET NULL' });
Usuario.hasOne(Cliente, { foreignKey: 'usuario_id', as: 'perfilCliente' });

// Auditoría: Quién creó el perfil de Cliente (Solo Admins en la práctica)
Cliente.belongsTo(Usuario, { foreignKey: 'creado_por_id', as: 'creador', onDelete: 'SET NULL' });
Usuario.hasMany(Cliente, { foreignKey: 'creado_por_id', as: 'clientesCreados' });

// Auditoría: Quién modificó el perfil de Cliente (Solo Admins en la práctica)
Cliente.belongsTo(Usuario, { foreignKey: 'modificado_por_id', as: 'editor', onDelete: 'SET NULL' });
Usuario.hasMany(Cliente, { foreignKey: 'modificado_por_id', as: 'clientesEditados' });

// === RELACIONES: TURNOS ===

// 1. Un Turno PERTENECE A un miembro del Staff (con alias 'barbero' para mantener tu lógica del Front)
Turno.belongsTo(Staff, { foreignKey: 'barbero_id', as: 'barbero' });
// Un miembro del Staff tiene muchos turnos asignados
Staff.hasMany(Turno, { foreignKey: 'barbero_id', as: 'turnos' });

// 2. Un Turno PERTENECE A un Servicio
Turno.belongsTo(Servicio, { foreignKey: 'servicio_id', as: 'servicio' });
// Un Servicio tiene muchos turnos
Servicio.hasMany(Turno, { foreignKey: 'servicio_id', as: 'turnosDelServicio' });

//3 . Un Turno PERTENECE A un Cliente
Turno.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });
Cliente.hasMany(Turno, { foreignKey: 'cliente_id', as: 'turnosDelCliente' });


module.exports = {
    Usuario,
    Staff,
    Cliente,
    Turno,
    Servicio
};