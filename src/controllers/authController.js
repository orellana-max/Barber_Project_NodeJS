// ruta: src/controllers/authController.js
const { Usuario } = require('../models/asociaciones');
const bcrypt = require('bcryptjs'); // O require('bcryptjs') según la librería instalada
//const esIdValido = require('../utils/validarIdNumerico');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email y contraseña requeridos.' });
        }

        // 1. Buscar ÚNICAMENTE al usuario por email
        const usuario = await Usuario.findOne({ where: { email: email.toLowerCase().trim() } });
        if (!usuario) {
            // Mensaje genérico por seguridad (evita revelar si el email existe o no)
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        // 2. Comparar la contraseña ingresada contra el hash guardado
        const esPasswordValido = await bcrypt.compare(password, usuario.password_hash);
        if (!esPasswordValido) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        // 3. Responder con los datos públicos del usuario (Sin el password_hash)
        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso.',
            usuario: {
                id: usuario.id,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error('Error en login:', error);
        return res.status(500).json({ error: 'Error interno del servidor.' });
    }
};

module.exports = {
    login
};