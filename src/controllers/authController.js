// ruta: src/controllers/authController.js
const { Usuario, Cliente, Staff } = require('../models/asociaciones');
const bcrypt = require('bcryptjs');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: 'Email y contraseña requeridos.' });
        }

        // 1. Buscar al usuario por email incluyendo sus perfiles asociados
        const usuario = await Usuario.findOne({
            where: { email: email.toLowerCase().trim() },
            include: [
                { model: Cliente, as: 'perfilCliente' },
                { model: Staff, as: 'perfilStaff' }
            ]
        });

        if (!usuario) {
            // Mensaje genérico por seguridad (evita revelar si el email existe o no)
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }
        

        // 2. Comparar la contraseña ingresada contra el hash guardado
        const esPasswordValido = await bcrypt.compare(password, usuario.password_hash);
        if (!esPasswordValido) {
            return res.status(401).json({ error: 'Credenciales inválidas.' });
        }

        // 3. Obtener los datos del perfil (Cliente o Staff)
        let nombre = '';
        let apellido = '';
        let telefono = '';
        let cliente_id = null;
        let staff_id = null;

        if (usuario.perfilCliente) {
            nombre = usuario.perfilCliente.nombre;
            apellido = usuario.perfilCliente.apellido;
            telefono = usuario.perfilCliente.telefono || '';
            cliente_id = usuario.perfilCliente.id;
        } else if (usuario.perfilStaff) {
            const partes = (usuario.perfilStaff.nombre_completo || '').trim().split(' ');
            nombre = partes[0] || '';
            apellido = partes.slice(1).join(' ') || '';
            telefono = usuario.perfilStaff.telefono || '';
            staff_id = usuario.perfilStaff.id;
        }

        const nombreCompleto = usuario.perfilStaff 
            ? usuario.perfilStaff.nombre_completo 
            : `${nombre} ${apellido}`.trim() || usuario.email;

        // Banderas de privilegios
        let es_admin = usuario.rol === 'admin';
        let es_cajero = usuario.rol === 'cajero';
        let es_barbero = usuario.rol === 'barbero';

        if (usuario.perfilStaff) {
            es_admin = Boolean(usuario.perfilStaff.es_admin || es_admin);
            es_cajero = Boolean(usuario.perfilStaff.es_cajero || es_cajero);
            es_barbero = Boolean(usuario.perfilStaff.es_barbero || es_barbero);
        }

        // 4. Responder con los datos públicos del usuario y su perfil
        return res.status(200).json({
            mensaje: 'Inicio de sesión exitoso.',
            usuario: {
                id: usuario.id,
                email: usuario.email,
                rol: usuario.rol,
                nombre,
                apellido,
                nombre_completo: nombreCompleto,
                telefono,
                cliente_id,
                staff_id,
                es_admin,
                es_cajero,
                es_barbero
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