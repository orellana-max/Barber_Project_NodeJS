// src/models/Staff.js
const { DataTypes } = require('sequelize');
const sequelize = require('../database'); // Ruta corregida

const Staff = sequelize.define('Staff', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nombre_completo: { type: DataTypes.STRING(100), allowNull: false },
    telefono: { type: DataTypes.STRING(20), allowNull: true },
    dni: { type: DataTypes.STRING(20), allowNull: false, unique: true },
    legajo: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    fecha_nacimiento: { type: DataTypes.DATEONLY, allowNull: false },
    especialidad: { type: DataTypes.STRING(100), allowNull: true }, // Ej: "Cortes modernos", "Colorimetría"
    
    // 🔗 Claves foráneas explícitas (¡Tu gran observación!)
    usuario_id: { type: DataTypes.INTEGER, allowNull: false, unique: true }, // Su cuenta de acceso única
    creado_por_id: { type: DataTypes.INTEGER, allowNull: true },             // Quién creó este perfil
    modificado_por_id: { type: DataTypes.INTEGER, allowNull: true },         // Quién lo editó por última vez
    
    // Habilitadores de funciones múltiples
    es_barbero: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    es_cajero: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    es_admin: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, {
    tableName: 'staff',
    timestamps: true
});

module.exports = Staff;