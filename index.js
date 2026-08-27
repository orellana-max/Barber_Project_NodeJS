// Ruta: Barber_Project_NodeJS/index.js
require('dotenv').config();
const app = require('./src/app');
const sequelize = require('./src/database');
const PORT = process.env.PORT || 3000;

const readline = require('readline/promises');
const { exec } = require('child_process');

// Función para conectar, SINCRONIZAR tablas y encender el motor
async function iniciarServidor() {
    try {
        // 1. Probar credenciales
        await sequelize.authenticate();
        console.log('⚡ ¡Conexión a MySQL establecida con éxito!');

        // 2. Intentar sincronización normal
        try {
            await sequelize.sync({ alter: true });
            console.log('📊 Tablas e historial de auditoría sincronizados con la DB.');
        } catch (syncError) {
            // Línea que muestra el mensaje y espera que presiones Enter para continuar:
            await (await readline.createInterface({ input: process.stdin, output: process.stdout }))
                .question(`\n⚠️ Ocurrió un error en la sincronización: ${syncError.message}\nPresiona [ENTER] para continuar con force:true... `);
            console.warn('⚠️ Falló alter:true. Reintentando con force:true para limpiar índices...');

            // Resetea y elimina las tablas/índices duplicados
            await sequelize.sync({ force: true });
            console.log('💥 Tablas recreadas con force:true.');

            // Aplica la estructura actualizada
            await sequelize.sync({ alter: true });
            console.log('🔄 Tablas resincronizadas con alter:true tras el reset.');

            exec('npm test', (err, stdout) => {
                if (err) console.error(`Error en pruebas: ${err.message}`);
                console.log(`Salida de pruebas:\n${stdout}`);
            });
        }

        // 3. Encender el servidor Express
        app.listen(PORT, () => {
            console.log(`🚀 Servidor corriendo con éxito en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('❌ Error fatal al iniciar el sistema:', error.message);
    }
}

iniciarServidor();