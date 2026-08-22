// Ruta: Barber_Project_NodeJS/tests/turnos.test.js
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/database');
const { Usuario, Staff, Servicio, Turno } = require('../src/models/asociaciones');
const bcrypt = require('bcryptjs'); // O require('bcryptjs') según la librería instalada

// Hasheamos la contraseña antes de guardar
const hashPassword = async (password) => {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
}


describe('🧪 Pruebas de Integración: Endpoints /turnos', () => {

    let barberoValidoId;
    let staffNoBarberoId;
    let servicioValidoId;

    // Se ejecuta ANTES de todas las pruebas: resetea tablas y carga datos base
    beforeAll(async () => {
        await sequelize.sync({ force: true });

        // #region Carga de datos base para pruebas

        // #region Crear Usuarios y Staff
        // 1. Crear Usuario y Staff que SÍ es barbero (id: 1)
        const usuarioBarbero = await Usuario.create({
            email: 'mati.staff@feelfree.com',
            password_hash: await hashPassword('user01'),
            rol: 'admin'
        });

        const staffBarbero = await Staff.create({
            nombre_completo: 'Matias Gimenez',
            telefono: '1122334455',
            dni: '44.111.001',
            legajo: 'LEG-001',
            fecha_nacimiento: '2000-07-15',
            especialidad: 'Cortes Clasicos y Barba',
            usuario_id: usuarioBarbero.id,
            es_barbero: true,
            es_cajero: true,
            es_admin: true
        });

        // 2. Crear Usuario y Staff que NO es barbero (id: 2)
        const usuarioRecepcion = await Usuario.create({
            email: 'muna.staff@feelfree.com',
            password_hash: await hashPassword('user02'),
            rol: 'cajero'
        });

        const staffNoBarbero = await Staff.create({
            nombre_completo: 'Marcela Orellana',
            telefono: '1166778899',
            dni: '37.444.002',
            legajo: 'LEG-002',
            fecha_nacimiento: '1993-11-16',
            usuario_id: usuarioRecepcion.id,
            es_barbero: false,
            es_cajero: true,
            es_admin: true
        });

        // 2. Crear Usuario y Staff que es barbero (id: 3)
        const usuarioBarbero2 = await Usuario.create({
            email: 'benja.babero@feelfree.com',
            password_hash: await hashPassword('user03'),
            rol: 'barbero'
        });

        const staffBarbero2 = await Staff.create({
            nombre_completo: 'Benjamin Rodriguez ',
            telefono: ' 11-6161-2525 ',
            dni: '44.333.003 ',
            legajo: 'LEG-003',
            fecha_nacimiento: '2005-11-25',
            especialidad: 'Colorimetria y Peinados',
            usuario_id: usuarioBarbero2.id,
            es_barbero: true,
            es_cajero: false,
            es_admin: false,
        });

        //#endregion

        // #region Crear Usuarios de clientes
        // 2.2 Crear usuarios de clientes (id: 3, 4, 5)
        await Usuario.create({
            email: 'cliente01@feelfree.com',
            password_hash: await hashPassword('cliente01'),
            rol: 'cliente'
        });

        await Usuario.create({
            email: 'cliente02@feelfree.com',
            password_hash: await hashPassword('cliente02'),
            rol: 'cliente'
        });

        await Usuario.create({
            email: 'cliente03@feelfree.com',
           password_hash: await hashPassword('cliente03'),
            rol: 'cliente'
        });
        // #endregion

        // #region Crear Servicios
        // 3. Crear Servicios (id: 1, 2, 3)
        const servicio1 = await Servicio.create({
            nombre: 'Corte Degrade',
            precio: 20000
        });

        const servicio2 = await Servicio.create({
            nombre: 'Perfilado de Barba',
            precio: 17000
        });

        const servicio3 = await Servicio.create({
            nombre: 'Corte y barba',
            precio: 23000
        });

        const servicio4 = await Servicio.create({
            nombre: 'Cejas',
            precio: 7000
        });

        const servicio5 = await Servicio.create({
            nombre: 'Global',
            precio: 70000
        });

        const servicio6 = await Servicio.create({
            nombre: 'Claritos',
            precio: 60000
        });
        // #endregion

        // #endregion

        barberoValidoId = staffBarbero.id;
        barbero2ValidoId = staffBarbero2.id;
        staffNoBarberoId = staffNoBarbero.id;
        servicioValidoId = servicio1.id;
    });

    // Se ejecuta AL FINALIZAR las pruebas: cierra la conexión a la BD
    afterAll(async () => {
        await sequelize.close();
    });

    // -----------------------------------------------------
    // 🟢 POST /turnos (Creación de turnos)
    // -----------------------------------------------------
    describe('POST /turnos', () => {

        test('Debe crear un turno exitosamente (201 Created)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente: 'Maximiliano Orellana',
                    fecha_hora: '2027-11-20 14:00',
                    barbero_id: barberoValidoId,
                    servicio_id: servicioValidoId
                });

            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('mensaje', `¡Turno agendado con éxito! para 2027-11-20 14:00`);
            expect(res.body.turno).toHaveProperty('id');
            expect(res.body.turno.cliente).toBe('Maximiliano Orellana');
            expect(res.body.turno.barbero.nombre_completo).toBe('Matias Gimenez');
        });

        test('Debe rechazar si el staff NO es barbero (400 Bad Request)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente: 'Juan Perez',
                    fecha_hora: '2027-11-20 15:00',
                    barbero_id: staffNoBarberoId, // Marcela Orellana (es_barbero: false)
                    servicio_id: servicioValidoId
                });

            expect(res.statusCode).toBe(400);
            expect(res.body.error).toBe('El ID provisto no pertenece a un barbero activo/válido.');
        });

        test('Debe rechazar si el servicio no existe (404 Not Found)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente: 'Pedro Gomez',
                    fecha_hora: '2027-11-20 16:00',
                    barbero_id: barberoValidoId,
                    servicio_id: 99999 // ID Inexistente
                });

            expect(res.statusCode).toBe(404);
            expect(res.body.error).toBe('El servicio seleccionado no existe en el sistema.');
        });

        test('Debe rechazar turnos con solapamiento de horario para el mismo barbero (409 Conflict)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente: 'Carlos Lopez',
                    fecha_hora: '2027-11-20 14:00', // Mismo horario que la primera prueba
                    barbero_id: barberoValidoId,
                    servicio_id: servicioValidoId
                });

            expect(res.statusCode).toBe(409);
            expect(res.body.error).toBe('El barbero ya tiene un turno asignado para esta fecha y hora.');
        });

        test('Debe rechazar turnos con solapamiento de horario para el mismo cliente (409 Conflict)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente: 'Maximiliano Orellana', // Mismo cliente que la primera prueba
                    fecha_hora: '2027-11-20 14:00', // Mismo horario que la primera prueba  
                    barbero_id: barbero2ValidoId,   // Otro barbero válido
                    servicio_id: servicioValidoId
                });

            expect(res.statusCode).toBe(409);
            expect(res.body.error).toBe('El cliente ya tiene un turno asignado para esta fecha y hora.');
        });

    });

    // -----------------------------------------------------
    // 🟡 GET /turnos (Consulta de turnos)
    // -----------------------------------------------------
    describe('GET /turnos', () => {

        test('Debe obtener todos los turnos con las asociaciones de Staff y Servicio (200 OK)', async () => {
            const res = await request(app).get('/turnos');

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
            expect(res.body[0]).toHaveProperty('barbero');
            expect(res.body[0]).toHaveProperty('servicio');
        });
    });
});