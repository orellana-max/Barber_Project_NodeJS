// Ruta: Barber_Project_NodeJS/tests/turnos.test.js
const request = require('supertest');
const app = require('../src/app');
const sequelize = require('../src/database');
const { Usuario, Staff, Servicio, Turno, Cliente } = require('../src/models/asociaciones');
const bcrypt = require('bcryptjs');

// Hasheamos la contraseña antes de guardar
const hashPassword = async (password) => {
    const saltRounds = 10;
    return await bcrypt.hash(password, saltRounds);
};

describe('🧪 Pruebas de Integración: Endpoints /turnos', () => {

    let barberoValidoId;
    let barbero2ValidoId;
    let staffNoBarberoId;
    let servicioValidoId;
    let clienteValidoId;
    let cliente2ValidoId;

    // Se ejecuta ANTES de todas las pruebas: resetea tablas y carga datos base
    beforeAll(async () => {
        await sequelize.sync({ force: true });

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

        // 3. Crear Usuario y Staff que es barbero (id: 3)
        const usuarioBarbero2 = await Usuario.create({
            email: 'benja.babero@feelfree.com',
            password_hash: await hashPassword('user03'),
            rol: 'barbero'
        });

        const staffBarbero2 = await Staff.create({
            nombre_completo: 'Benjamin Rodriguez',
            telefono: '11-6161-2525',
            dni: '44.333.003',
            legajo: 'LEG-003',
            fecha_nacimiento: '2005-11-25',
            especialidad: 'Colorimetria y Peinados',
            usuario_id: usuarioBarbero2.id,
            es_barbero: true,
            es_cajero: false,
            es_admin: false
        });
        //#endregion

        // #region Crear Usuarios y Perfiles de Clientes
        const usuarioCliente1 = await Usuario.create({
            email: 'cliente01@feelfree.com',
            password_hash: await hashPassword('cliente01'),
            rol: 'cliente'
        });

        const cliente1 = await Cliente.create({
            nombre: 'Maximiliano',
            apellido: 'Orellana',
            telefono: '1122334455',
            usuario_id: usuarioCliente1.id
        });

        const usuarioCliente2 = await Usuario.create({
            email: 'cliente02@feelfree.com',
            password_hash: await hashPassword('cliente02'),
            rol: 'cliente'
        });

        const cliente2 = await Cliente.create({
            nombre: 'Carlos',
            apellido: 'Lopez',
            telefono: '1133445566',
            usuario_id: usuarioCliente2.id
        });

        const usuarioCliente3 = await Usuario.create({
            email: 'cliente03@feelfree.com',
            password_hash: await hashPassword('cliente03'),
            rol: 'cliente'
        });

        await Cliente.create({
            nombre: 'Pedro',
            apellido: 'Gomez',
            telefono: '1144556677',
            usuario_id: usuarioCliente3.id
        });
        // #endregion

        // #region Crear Servicios
        const servicio1 = await Servicio.create({
            nombre: 'Corte Degrade',
            precio: 20000
        });

        await Servicio.create({
            nombre: 'Perfilado de Barba',
            precio: 17000
        });

        await Servicio.create({
            nombre: 'Corte y barba',
            precio: 23000
        });

        await Servicio.create({
            nombre: 'Cejas',
            precio: 7000
        });

        await Servicio.create({
            nombre: 'Global',
            precio: 70000
        });

        await Servicio.create({
            nombre: 'Claritos',
            precio: 60000
        });
        // #endregion


        barberoValidoId = staffBarbero.id;
        barbero2ValidoId = staffBarbero2.id;
        clienteValidoId = cliente1.id;
        cliente2ValidoId = cliente2.id;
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
                    cliente_id: clienteValidoId,
                    fecha_hora: '2027-11-20 14:00',
                    barbero_id: barberoValidoId,
                    servicio_id: servicioValidoId
                });

            expect(res.statusCode).toBe(201);
            expect(res.body).toHaveProperty('mensaje', `¡Turno agendado con éxito! para 2027-11-20 14:00`);
            expect(res.body.turno).toHaveProperty('id');
            expect(res.body.turno.cliente.nombre).toBe('Maximiliano');
            expect(res.body.turno.cliente.apellido).toBe('Orellana');
            expect(res.body.turno.barbero.nombre_completo).toBe('Matias Gimenez');
        });

        test('Debe rechazar si el staff NO es barbero (400 Bad Request)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente_id: clienteValidoId,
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
                    cliente_id: clienteValidoId,
                    fecha_hora: '2027-11-20 16:00',
                    barbero_id: barberoValidoId,
                    servicio_id: 99999 // ID Inexistente
                });

            expect(res.statusCode).toBe(404);
            expect(res.body.error).toBe('El servicio seleccionado no existe en el sistema.');
        });

        test('Debe rechazar si el cliente no existe (404 Not Found)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente_id: 99999, // Cliente inexistente
                    fecha_hora: '2027-11-20 17:00',
                    barbero_id: barberoValidoId,
                    servicio_id: servicioValidoId
                });

            expect(res.statusCode).toBe(404);
            expect(res.body.error).toBe('El cliente seleccionado no existe en el sistema.');
        });

        test('Debe rechazar turnos con solapamiento de horario para el mismo barbero (409 Conflict)', async () => {
            const res = await request(app)
                .post('/turnos')
                .send({
                    cliente_id: cliente2ValidoId,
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
                    cliente_id: clienteValidoId, // Mismo cliente que la primera prueba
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

        test('Debe obtener todos los turnos con las asociaciones de Staff, Servicio y Cliente (200 OK)', async () => {
            const res = await request(app).get('/turnos');

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body.length).toBeGreaterThan(0);
            expect(res.body[0]).toHaveProperty('barbero');
            expect(res.body[0]).toHaveProperty('servicio');
            expect(res.body[0]).toHaveProperty('cliente');
            expect(res.body[0].cliente).toHaveProperty('nombre');
            expect(res.body[0].cliente).toHaveProperty('apellido');
        });

        test('Debe filtrar turnos por barbero_id protegiendo la privacidad de otros barberos (200 OK)', async () => {
            const res = await request(app).get(`/turnos?barbero_id=${barberoValidoId}`);

            expect(res.statusCode).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            res.body.forEach(t => {
                expect(t.barbero_id).toBe(barberoValidoId);
            });
        });
    });

    // -----------------------------------------------------
    // 🟣 POST /usuarios (Registro automático de Cliente)
    // -----------------------------------------------------
    describe('POST /usuarios (Registro con perfil de Cliente)', () => {
        test('Debe crear un Usuario y automáticamente su registro en Clientes (201 Created)', async () => {
            const res = await request(app)
                .post('/usuarios')
                .send({
                    nombre: 'Lucas',
                    apellido: 'Martinez',
                    telefono: '1199887766',
                    email: 'lucas.test@feelfree.com',
                    password: 'password123',
                    rol: 'cliente'
                });

            expect(res.statusCode).toBe(201);
            expect(res.body.usuario).toHaveProperty('id');
            expect(res.body.usuario).toHaveProperty('cliente_id');
            expect(res.body.usuario.cliente_id).not.toBeNull();
            expect(res.body.usuario.nombre).toBe('Lucas');
            expect(res.body.usuario.apellido).toBe('Martinez');

            // Verificar existencia en la base de datos
            const clienteEnBd = await Cliente.findByPk(res.body.usuario.cliente_id);
            expect(clienteEnBd).not.toBeNull();
            expect(clienteEnBd.nombre).toBe('Lucas');
            expect(clienteEnBd.apellido).toBe('Martinez');
            expect(clienteEnBd.telefono).toBe('1199887766');
            expect(clienteEnBd.usuario_id).toBe(res.body.usuario.id);
        });
    });
});