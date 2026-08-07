'use strict';

//  para correr el seeders : npx sequelize-cli db:seed:all --config config/config.js
//  para deshacer la ultima carga npx sequelize-cli db:seed:undo --config config/config.js


/** @type {import('sequelize-cli').Migration} */
module.exports = {
  // 📌 UP: Se ejecuta cuando cargás los datos iniciales
  async up(queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * await queryInterface.bulkInsert('People', [{
     *   name: 'John Doe',
     *   isBetaMember: false
     * }], {});
    */

    await queryInterface.bulkInsert('usuarios', [{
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
    }], {});

    await queryInterface.bulkInsert('staff', [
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
        nombre_completo: 'Benjamin Rodriguez ',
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
      }], {});

    await queryInterface.bulkInsert('servicios', [
      {
        nombre: 'Corte Degrade',
        precio: 15000,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Perfilado de Barba',
        precio: 6000,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        nombre: 'Corte y barba',
        precio: 20000,
        createdAt: new Date(),
        updatedAt: new Date()
      }], {});

  },

  // 📌 DOWN: Se ejecuta si querés revertir/limpiar la carga de datos
  async down(queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
    await queryInterface.bulkDelete('staff', null, {});
    await queryInterface.bulkDelete('usuarios', null, {});
    await queryInterface.bulkDelete('servicios', null, {});
  }
};
