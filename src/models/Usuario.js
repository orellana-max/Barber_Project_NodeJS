// src/models/Usuario.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Usuario = sequelize.define('Usuario', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING(100), allowNull: false, 
        unique: true, validate: { isEmail: true } 
    },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    rol: {
        type: DataTypes.ENUM('cliente', 'barbero', 'cajero', 'admin'),
        allowNull: false
    }
}, {
    tableName: 'usuarios', timestamps: true
}
);

module.exports = Usuario;