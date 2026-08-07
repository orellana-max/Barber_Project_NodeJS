// Ruta: Barber_Project_NodeJS/src/app.js
const express = require('express');
const app = express();

// Importar asociaciones/relaciones
require('./models/asociaciones');

// IMPORTAR ENRUTADORES
const staffRoutes = require('./routes/staffRoutes');
const turnosRoutes = require('./routes/turnosRoutes');
const serviciosRoutes = require('./routes/serviciosRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');

// MIDDLEWARES
app.use(express.json());

// Middleware capturador de JSON mal formado
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
        return res.status(400).json({
            error: 'El cuerpo de la petición (JSON) tiene un error de sintaxis y no pudo ser procesado.' 
        });
    }
    next();
});

// ENDPOINTS DIRECTOS
app.get('/', (req, res) => {
    res.send('¡Bienvenidos a la API de la barberia FEEL FREE! 💈 Turnos Online');
});

// ENDPOINTS MODULARIZADOS
app.use('/turnos', turnosRoutes);
app.use('/servicios', serviciosRoutes);
app.use('/staff', staffRoutes);
app.use('/usuarios', usuariosRoutes);

module.exports = app;