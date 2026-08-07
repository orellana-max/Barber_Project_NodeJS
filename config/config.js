// Ruta: config/config.js

require('dotenv').config(); // Carga variables de entorno si usás .env

module.exports = {
  development: {
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'admin', // Tu contraseña de MySQL
    database: process.env.DB_NAME || 'feelfree_db', // Nombre de tu base de datos
    host: process.env.DB_HOST || '127.0.0.1',
    dialect: 'mysql',

    // 📌 Zona horaria para Sequelize CLI
    //timezone: '-03:00'
  }
};