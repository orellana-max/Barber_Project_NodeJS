// src/models/Turno.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Turno = sequelize.define('Turno', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    cliente: { type: DataTypes.STRING(100), allowNull: false }, // Nota: Luego lo vincularemos a la tabla Clientes
    fecha_hora: { type: DataTypes.DATE, allowNull: false },
    barbero_id: { type: DataTypes.INTEGER, allowNull: false }, // Apunta a Staff puro
    servicio_id: { type: DataTypes.INTEGER, allowNull: false } // Apunta a Servicio puro
}, {
    tableName: 'turnos',
    timestamps: true // Habilitamos auditoría de fechas de creación/cambios
});

module.exports = Turno;