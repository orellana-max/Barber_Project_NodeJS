// src/models/Turno.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Turno = sequelize.define('Turno', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    fecha_hora: { type: DataTypes.DATE, allowNull: false },
    cliente_id: { type: DataTypes.INTEGER, allowNull: false }, // Apunta a Cliente puro
    barbero_id: { type: DataTypes.INTEGER, allowNull: false }, // Apunta a Staff puro
    servicio_id: { type: DataTypes.INTEGER, allowNull: false } // Apunta a Servicio puro
}, {
    tableName: 'turnos',
    timestamps: true // Habilitamos auditoría de fechas de creación/cambios
});

module.exports = Turno;