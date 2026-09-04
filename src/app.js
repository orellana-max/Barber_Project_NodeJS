// Ruta: Barber_Project_NodeJS/src/app.js
const express = require('express');
const path = require('path');
const app = express();
const cors = require('cors');

app.use(cors()); // Habilita peticiones desde localhost:5173

// Importar asociaciones/relaciones
require('./models/asociaciones');

// 1. MIDDLEWARES DE PARSEO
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

// 2. ARCHIVOS ESTÁTICOS (Servirá el index.html de public para la rama vanilla)
//app.use(express.static(path.join(__dirname, '../public')));

// 3. IMPORTAR ENRUTADORES
const usuariosRoutes = require('./routes/usuariosRoutes');
const staffRoutes = require('./routes/staffRoutes');
const serviciosRoutes = require('./routes/serviciosRoutes');
const turnosRoutes = require('./routes/turnosRoutes');
const authRoutes = require('./routes/authRoutes');
const clientesRoutes = require('./routes/clientesRoutes');

// 4. ENDPOINTS MODULARIZADOS
app.use('/usuarios', usuariosRoutes);
app.use('/staff', staffRoutes);
app.use('/servicios', serviciosRoutes);
app.use('/turnos', turnosRoutes);
app.use('/auth', authRoutes);
app.use('/clientes', clientesRoutes);

// 5. RUTA POR DEFECTO (Cualquier otra ruta no definida)
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada.' });
});

module.exports = app;