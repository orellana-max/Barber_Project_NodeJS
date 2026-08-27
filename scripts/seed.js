// scripts/seed.js

// Importás la instancia de Sequelize directamente de tu archivo de BD
const sequelize = require('../src/database');
const { Usuario, Staff, Servicio, Turno, Cliente } = require('../src/models/asociaciones');

const cargarDatosPrueba = async () => {
    try {
        console.log('🔄 Conectando y reseteando base de datos...');

        // Sincroniza y reinicia las tablas (force: true elimina datos previos)
        await sequelize.sync({ force: true });

        console.log('🌱 Insertando datos de Usuarios...');
        const usuariosCreado = await Usuario.bulkCreate([
            {
                email: 'mati.staff@feelfree.com',
                password_hash: 'feelfree01',
                rol: 'admin',
                createdAt: new Date(),
                updatedAt: new Date()
            }, {
                email: 'muna.staff@feelfree.com',
                password_hash: 'feelfree02',
                rol: 'cajero',
                createdAt: new Date(),
                updatedAt: new Date()
            }, {
                email: 'benja.babero@feelfree.com',
                password_hash: 'feelfree03',
                rol: 'barbero',
                createdAt: new Date(),
                updatedAt: new Date()
            }, {
                email: 'cliente01@feelfree.com',
                password_hash: 'cliente01',
                rol: 'cliente',
                createdAt: new Date(),
                updatedAt: new Date()
            }, {
                email: 'cliente02@feelfree.com',
                password_hash: 'cliente02',
                rol: 'cliente',
                createdAt: new Date(),
                updatedAt: new Date()
            }, {
                email: 'cliente03@feelfree.com',
                password_hash: 'cliente03',
                rol: 'cliente',
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);

        console.log('🌱 Insertando datos de Staff...');
        const staffCreado = await Staff.bulkCreate([
            {
                nombre_completo: 'Matias Gimenez',
                telefono: '1122334455',
                dni: '44.111.001',
                legajo: 'LEG-001',
                fecha_nacimiento: '2000-07-15',
                especialidad: 'Cortes Clasicos y Barba',
                usuario_id: 1, // ⚠️ Asegurate de que este ID de usuario exista en la tabla 'usuarios'
                es_barbero: true,
                es_cajero: true,
                es_admin: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                nombre_completo: 'Marcela Orellana',
                telefono: '1166778899',
                dni: '37.444.002',
                legajo: 'LEG-002',
                fecha_nacimiento: '1992-10-16',
                //especialidad: 'Colorimetria y Peinados',
                usuario_id: 2,
                es_barbero: false,
                es_cajero: true,
                es_admin: false,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                nombre_completo: 'Benja ',
                telefono: ' 11-6161-2525 ',
                dni: '44.333.003 ',
                legajo: 'LEG-003',
                fecha_nacimiento: '2005-11-25',
                especialidad: 'Colorimetria y Peinados',
                usuario_id: 3,
                es_barbero: true,
                es_cajero: false,
                es_admin: false,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);

        console.log('🌱 Insertando datos de Clientes...');
        const clientesCreados = await Cliente.bulkCreate([
            {
                nombre: 'Maximiliano',
                apellido: 'Orellana',
                telefono: '1122334455',
                usuario_id: 4,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                nombre: 'Carlos',
                apellido: 'Lopez',
                telefono: '1133445566',
                usuario_id: 5,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                nombre: 'Pedro',
                apellido: 'Gomez',
                telefono: '1144556677',
                usuario_id: 6,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ]);

        console.log('🌱 Insertando datos de Servicios...');
        const serviciosCreados = await Servicio.bulkCreate([
            {
                nombre: 'Corte Degrade', precio: 15000,
                createdAt: new Date(), updatedAt: new Date()
            },
            {
                nombre: 'Perfilado de Barba', precio: 6000,
                createdAt: new Date(), updatedAt: new Date()
            },
            {
                nombre: 'Corte y barba', precio: 20000,
                createdAt: new Date(), updatedAt: new Date()
            }
        ]);

        console.log('✅ ¡Base de datos poblada con éxito!');
        console.log(`Usuarios creados: ${usuariosCreado.length}`);
        console.log(`Staff creados: ${staffCreado.length}`);
        console.log(`Clientes creados: ${clientesCreados.length}`);
        console.log(`Servicios creados: ${serviciosCreados.length}`);

    } catch (error) {
        console.error('❌ Error al cargar datos iniciales:', error);
    } finally {
        await sequelize.close();
    }
};

cargarDatosPrueba();

// Bash
// node scripts/seed.js