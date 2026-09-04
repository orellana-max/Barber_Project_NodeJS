// src/models/Cliente.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database'); // Ruta corregida

const Cliente = sequelize.define('Cliente', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(50), allowNull: false },
    apellido: { type: DataTypes.STRING(50), allowNull: false },
    telefono: { type: DataTypes.STRING(25), allowNull: true },
    
    // 🔗 Claves foráneas explícitas (¡Tu gran observación!)
    usuario_id: { type: DataTypes.INTEGER, allowNull: true, unique: true }, // Su cuenta de acceso única
    creado_por_id: { type: DataTypes.INTEGER, allowNull: true },             // Quién creó este perfil
    modificado_por_id: { type: DataTypes.INTEGER, allowNull: true },         // Quién lo editó por última vez
}, {
    tableName: 'clientes',
    timestamps: true
});

module.exports = Cliente;