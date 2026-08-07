// Ruta: Barber_Project_NodeJS/index.js
const app = require('./src/app');
const sequelize = require('./src/database');
const PORT = 3000;

// Función para conectar, SINCRONIZAR tablas y encender el motor
async function iniciarServidor() {
    try {
        // 1. Probar credenciales
        await sequelize.authenticate();
        console.log('⚡ ¡Conexión a MySQL establecida con éxito!');
        // 2. Sincronizar modelos con la DB (Crea tablas y auditorías automáticamente)
        await sequelize.sync({ alter: true }); // alter force
        console.log('📊 Tablas e historial de auditoría sincronizados con la DB.');
        // 3. Encender el servidor Express
        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo con éxito en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('❌ Error fatal al iniciar el sistema:', error.message);
    }
}

iniciarServidor();